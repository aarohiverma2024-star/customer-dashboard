import { FEATURE_FLAGS, OFFLINE_TIMEOUT_MINS } from '../config/features';
import { supabase } from '../lib/supabase';
import { ChargePoint, CustomerBattery } from '../types/customer';
import { formatTimeIST } from '../utils/formatters';

interface DbBatteryRow {
  id: string;
  nickname: string;
  capacity_ah?: number | null;
  assigned_customer_email: string | null;
  status: CustomerBattery['rawStatus'];
  soc: number | string;
  terminal_voltage: number | string;
  current_amps: number | string;
  fault_code: string | null;
  fault_message: string | null;
  last_trip_distance_km: number | string;
  gnss_distance_km: number | string;
  estimated_distance_km: number | string;
  lifetime_odometer_km?: number | string | null;
  calibration_k_wh_per_km: number | string | null;
  last_seen_at: string;
  updated_at: string;
}

interface DbGpsFixRow {
  lat: number;
  lng: number;
  accuracy_meters: number | string | null;
  location_name: string | null;
  fix_time: string;
}

interface DbTripRow {
  gnss_distance_km: number | string;
  estimated_distance_km: number | string;
  calibration_k_wh_per_km?: number | string | null;
}

interface DbTelemetryRow {
  recorded_at: string;
  soc: number | string;
  terminal_voltage: number | string;
  current_amps: number | string;
}

export interface CustomerThresholds {
  lowBatteryThresholdPct: number | null;
  offlineTimeoutMins: number;
}

export async function fetchCustomerThresholds(): Promise<CustomerThresholds> {
  if (!supabase) {
    return {
      lowBatteryThresholdPct: null,
      offlineTimeoutMins: OFFLINE_TIMEOUT_MINS,
    };
  }

  const { data, error } = await supabase.rpc('get_customer_battery_thresholds');
  if (error || !data || !Array.isArray(data) || data.length === 0) {
    return {
      lowBatteryThresholdPct: null,
      offlineTimeoutMins: OFFLINE_TIMEOUT_MINS,
    };
  }

  const row = data[0] as {
    low_battery_threshold_pct?: number | null;
    offline_timeout_mins?: number | null;
  };
  return {
    lowBatteryThresholdPct:
      row.low_battery_threshold_pct != null
        ? Number(row.low_battery_threshold_pct)
        : null,
    offlineTimeoutMins: Number(row.offline_timeout_mins ?? OFFLINE_TIMEOUT_MINS),
  };
}

/**
 * Fetch ONLY the battery assigned to the authenticated customer email.
 * Enforced on PostgreSQL via RLS (`lower(assigned_customer_email) = lower(auth.jwt() ->> 'email')`).
 * Never queries SIM records, event logs, or admin tables.
 */
export async function fetchAssignedCustomerBattery(
  authenticatedEmail: string
): Promise<{ battery: CustomerBattery | null; error: string | null }> {
  if (!supabase) {
    return { battery: null, error: 'Supabase client is not configured.' };
  }

  const coreColumns = [
    'id',
    'nickname',
    'assigned_customer_email',
    'status',
    'soc',
    'terminal_voltage',
    'current_amps',
    'fault_code',
    'fault_message',
    'last_trip_distance_km',
    'gnss_distance_km',
    'estimated_distance_km',
    'calibration_k_wh_per_km',
    'last_seen_at',
    'updated_at',
  ];

  // Only request lifetime_odometer_km if the client explicitly confirms customer access
  if (FEATURE_FLAGS.showLifetimeOdometer) {
    coreColumns.push('lifetime_odometer_km');
  }

  const columnsWithCapacity = [...coreColumns, 'capacity_ah'];

  let { data: batteryRows, error: batteryErr } = await supabase
    .from('batteries')
    .select(columnsWithCapacity.join(','))
    .ilike('assigned_customer_email', authenticatedEmail.trim())
    .limit(1);

  // Graceful fallback if capacity_ah column has not been migrated yet on the shared DB
  if (batteryErr && batteryErr.message.includes('capacity_ah')) {
    const retry = await supabase
      .from('batteries')
      .select(coreColumns.join(','))
      .ilike('assigned_customer_email', authenticatedEmail.trim())
      .limit(1);
    batteryRows = retry.data;
    batteryErr = retry.error;
  }

  if (batteryErr) {
    return { battery: null, error: batteryErr.message };
  }

  const row = (batteryRows as unknown as DbBatteryRow[] | null)?.[0];
  if (!row) {
    return { battery: null, error: null };
  }

  // Fetch latest GNSS fixes and latest separate trip record in parallel
  const [gpsRes, tripRes] = await Promise.all([
    supabase
      .from('gps_fixes')
      .select('lat,lng,accuracy_meters,location_name,fix_time')
      .eq('battery_id', row.id)
      .order('fix_time', { ascending: false })
      .limit(16),
    supabase
      .from('trips')
      .select('gnss_distance_km,estimated_distance_km,calibration_k_wh_per_km')
      .eq('battery_id', row.id)
      .order('ended_at', { ascending: false })
      .limit(1),
  ]);

  const fixes = (gpsRes.data ?? []) as DbGpsFixRow[];
  const latestFix = fixes[0] ?? null;

  const latestTripRow = !tripRes.error
    ? ((tripRes.data ?? []) as DbTripRow[])[0] ?? null
    : null;

  const gnssKm = Number(
    latestTripRow?.gnss_distance_km ?? row.gnss_distance_km ?? 0
  );
  const estKm = Number(
    latestTripRow?.estimated_distance_km ?? row.estimated_distance_km ?? 0
  );
  const totalLastTrip = latestTripRow
    ? Number((gnssKm + estKm).toFixed(1))
    : Number(row.last_trip_distance_km ?? 0) ||
      Number((gnssKm + estKm).toFixed(1));

  const denom = gnssKm + estKm > 0 ? gnssKm + estKm : totalLastTrip;
  const estShare = denom > 0 ? Number(((estKm / denom) * 100).toFixed(1)) : 0;
  const gnssShare = denom > 0 ? Number((100 - estShare).toFixed(1)) : 100;

  let chargeHistory: ChargePoint[] | undefined;
  let lastChargeSession: CustomerBattery['lastChargeSession'] = null;

  if (FEATURE_FLAGS.showChargeGraph || FEATURE_FLAGS.showLastChargeTime) {
    const { data: telRows } = await supabase
      .from('telemetry_snapshots')
      .select('recorded_at,soc,terminal_voltage,current_amps')
      .eq('battery_id', row.id)
      .order('recorded_at', { ascending: false })
      .limit(24);

    if (telRows && telRows.length > 0) {
      const ordered = [...(telRows as DbTelemetryRow[])].reverse();
      if (FEATURE_FLAGS.showChargeGraph) {
        chargeHistory = ordered.map((t) => ({
          time: formatTimeIST(t.recorded_at).replace(' IST', ''),
          terminalVoltage: Number(t.terminal_voltage),
          current: Number(t.current_amps),
        }));
      }
      if (FEATURE_FLAGS.showLastChargeTime) {
        const chargingPoints = ordered.filter((t) => Number(t.current_amps) > 0.5);
        if (chargingPoints.length > 0) {
          const first = chargingPoints[0];
          const last = chargingPoints[chargingPoints.length - 1];
          const durationMins = Math.max(
            1,
            Math.round(
              (new Date(last.recorded_at).getTime() -
                new Date(first.recorded_at).getTime()) /
                60000
            )
          );
          const cap = row.capacity_ah === 40 ? 2.4 : 2.7;
          lastChargeSession = {
            startTimeIso: first.recorded_at,
            endTimeIso: last.recorded_at,
            durationMins,
            startSoc: Number(first.soc),
            endSoc: Number(last.soc),
            energyAddedKwh: Number(
              Math.max(
                0,
                ((Number(last.soc) - Number(first.soc)) / 100) * cap
              ).toFixed(2)
            ),
          };
        }
      }
    }
  }

  const routePoints: [number, number][] | undefined =
    fixes.length >= 2
      ? [...fixes].reverse().map((f) => [Number(f.lat), Number(f.lng)])
      : undefined;

  const capacityAh: 40 | 45 | null =
    row.capacity_ah === 40 ? 40 : row.capacity_ah === 45 ? 45 : null;

  const calibrationK =
    latestTripRow?.calibration_k_wh_per_km != null
      ? Number(latestTripRow.calibration_k_wh_per_km)
      : row.calibration_k_wh_per_km != null
      ? Number(row.calibration_k_wh_per_km)
      : null;

  return {
    battery: {
      id: row.id,
      nickname: row.nickname,
      capacityAh,
      assignedCustomerEmail: row.assigned_customer_email ?? authenticatedEmail,
      rawStatus: row.status,
      soc: Number(row.soc),
      terminalVoltage: Number(row.terminal_voltage),
      currentAmps: Number(row.current_amps),
      faultCode: row.fault_code,
      faultMessage: row.fault_message,
      lastSeenIso: row.last_seen_at,
      lastUpdatedIso: row.updated_at,
      trip: {
        lastTripDistanceKm: totalLastTrip,
        gnssDistanceKm: gnssKm,
        estimatedDistanceKm: estKm,
        gnssSharePct: gnssShare,
        estimatedSharePct: estShare,
        calibrationKWhPerKm: calibrationK,
        ...(FEATURE_FLAGS.showLifetimeOdometer
          ? { lifetimeOdometerKm: Number(row.lifetime_odometer_km ?? 0) }
          : {}),
      },
      location: latestFix
        ? {
            lat: Number(latestFix.lat),
            lng: Number(latestFix.lng),
            accuracyMeters:
              latestFix.accuracy_meters != null
                ? Number(latestFix.accuracy_meters)
                : null,
            locationName: latestFix.location_name,
            lastGnssFixIso: latestFix.fix_time,
            lastTripRoute: routePoints,
          }
        : {
            lat: null,
            lng: null,
            accuracyMeters: null,
            locationName: null,
            lastGnssFixIso: null,
          },
      chargeHistory,
      lastChargeSession,
    },
    error: null,
  };
}
