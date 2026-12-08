import { CustomerBattery } from '../types/customer';

export type DemoScenarioId =
  | 'charging'
  | 'discharging'
  | 'idle'
  | 'low'
  | 'fault'
  | 'offline'
  | 'no_gps'
  | 'unassigned';

export interface DemoScenarioOption {
  id: DemoScenarioId;
  label: string;
  caption: string;
}

export const DEMO_SCENARIOS: DemoScenarioOption[] = [
  { id: 'charging', label: 'Charging', caption: 'NMC-0248 · 78% · +18.4 A' },
  { id: 'discharging', label: 'In Use', caption: 'NMC-0114 · 64% · −22.6 A' },
  { id: 'idle', label: 'Idle', caption: 'NMC-0309 · 88% · Parked' },
  { id: 'low', label: 'Low (<20%)', caption: 'NMC-0412 · 14% · Alert' },
  { id: 'fault', label: 'BMS Fault', caption: 'NMC-0507 · Fault alert' },
  { id: 'offline', label: 'Offline (>10m)', caption: 'NMC-0619 · Stale readings' },
  { id: 'no_gps', label: 'No GPS Fix', caption: 'NMC-0703 · Location unavailable' },
  { id: 'unassigned', label: 'Unassigned', caption: 'No pack linked to email' },
];

function minsAgoIso(mins: number): string {
  return new Date(Date.now() - mins * 60_000).toISOString();
}

const SAMPLE_CHARGE_HISTORY = [
  { time: '11:30', terminalVoltage: 56.4, current: 18.2 },
  { time: '11:50', terminalVoltage: 58.1, current: 18.5 },
  { time: '12:10', terminalVoltage: 60.0, current: 18.4 },
  { time: '12:30', terminalVoltage: 61.9, current: 18.1 },
  { time: '12:50', terminalVoltage: 63.4, current: 16.4 },
  { time: '13:10', terminalVoltage: 64.5, current: 11.8 },
  { time: '13:30', terminalVoltage: 64.8, current: 6.2 },
];

export function getDemoScenarioBattery(
  scenario: DemoScenarioId,
  email: string
): CustomerBattery | null {
  if (scenario === 'unassigned') return null;

  const baseTrip = {
    lastTripDistanceKm: 42.6,
    gnssDistanceKm: 39.2,
    estimatedDistanceKm: 3.4,
    gnssSharePct: 92.0,
    estimatedSharePct: 8.0,
    calibrationKWhPerKm: 28.4,
    lifetimeOdometerKm: 4286.4,
  };

  switch (scenario) {
    case 'charging':
      return {
        id: 'NMC-0248',
        nickname: 'Pack Alpha-48',
        capacityAh: 45,
        assignedCustomerEmail: email,
        rawStatus: 'charging',
        soc: 78,
        terminalVoltage: 64.8,
        currentAmps: 18.4,
        faultCode: null,
        faultMessage: null,
        lastSeenIso: minsAgoIso(1),
        lastUpdatedIso: minsAgoIso(1),
        trip: baseTrip,
        location: {
          lat: 12.9352,
          lng: 77.6245,
          accuracyMeters: 12,
          locationName: 'Koramangala Charging Bay, Bengaluru',
          lastGnssFixIso: minsAgoIso(1),
          lastTripRoute: [
            [12.9279, 77.6112],
            [12.9301, 77.6158],
            [12.9324, 77.6194],
            [12.9340, 77.6221],
            [12.9352, 77.6245],
          ],
        },
        chargeHistory: SAMPLE_CHARGE_HISTORY,
        lastChargeSession: {
          startTimeIso: minsAgoIso(125),
          endTimeIso: minsAgoIso(5),
          durationMins: 120,
          startSoc: 32,
          endSoc: 78,
          energyAddedKwh: 1.24,
        },
      };

    case 'discharging':
      return {
        id: 'NMC-0114',
        nickname: 'Pack Metro-14',
        capacityAh: 40,
        assignedCustomerEmail: email,
        rawStatus: 'discharging',
        soc: 64,
        terminalVoltage: 60.2,
        currentAmps: -22.6,
        faultCode: null,
        faultMessage: null,
        lastSeenIso: minsAgoIso(1),
        lastUpdatedIso: minsAgoIso(1),
        trip: {
          lastTripDistanceKm: 31.8,
          gnssDistanceKm: 29.9,
          estimatedDistanceKm: 1.9,
          gnssSharePct: 94.0,
          estimatedSharePct: 6.0,
          calibrationKWhPerKm: 26.8,
          lifetimeOdometerKm: 3190.2,
        },
        location: {
          lat: 12.9784,
          lng: 77.6408,
          accuracyMeters: 9,
          locationName: '100 Feet Road, Indiranagar, Bengaluru',
          lastGnssFixIso: minsAgoIso(1),
          lastTripRoute: [
            [12.9612, 77.6288],
            [12.9675, 77.6329],
            [12.9731, 77.6372],
            [12.9784, 77.6408],
          ],
        },
        chargeHistory: SAMPLE_CHARGE_HISTORY,
        lastChargeSession: {
          startTimeIso: minsAgoIso(340),
          endTimeIso: minsAgoIso(245),
          durationMins: 95,
          startSoc: 41,
          endSoc: 92,
          energyAddedKwh: 1.22,
        },
      };

    case 'idle':
      return {
        id: 'NMC-0309',
        nickname: 'Pack Courier-09',
        capacityAh: 45,
        assignedCustomerEmail: email,
        rawStatus: 'idle',
        soc: 88,
        terminalVoltage: 64.1,
        currentAmps: 0.0,
        faultCode: null,
        faultMessage: null,
        lastSeenIso: minsAgoIso(2),
        lastUpdatedIso: minsAgoIso(2),
        trip: {
          lastTripDistanceKm: 18.4,
          gnssDistanceKm: 17.5,
          estimatedDistanceKm: 0.9,
          gnssSharePct: 95.1,
          estimatedSharePct: 4.9,
          calibrationKWhPerKm: 27.9,
          lifetimeOdometerKm: 2145.6,
        },
        location: {
          lat: 18.5913,
          lng: 73.7389,
          accuracyMeters: 15,
          locationName: 'Hinjewadi Phase 2 Hub, Pune',
          lastGnssFixIso: minsAgoIso(3),
          lastTripRoute: [
            [18.5792, 73.7291],
            [18.5844, 73.7332],
            [18.5881, 73.7364],
            [18.5913, 73.7389],
          ],
        },
      };

    case 'low':
      return {
        id: 'NMC-0412',
        nickname: 'Pack Swift-12',
        capacityAh: 40,
        assignedCustomerEmail: email,
        rawStatus: 'discharging',
        soc: 14,
        terminalVoltage: 54.8,
        currentAmps: -4.2,
        faultCode: null,
        faultMessage: null,
        lastSeenIso: minsAgoIso(2),
        lastUpdatedIso: minsAgoIso(2),
        trip: {
          lastTripDistanceKm: 56.2,
          gnssDistanceKm: 48.3,
          estimatedDistanceKm: 7.9,
          gnssSharePct: 85.9,
          estimatedSharePct: 14.1,
          calibrationKWhPerKm: 29.1,
          lifetimeOdometerKm: 5892.0,
        },
        location: {
          lat: 17.4435,
          lng: 78.3772,
          accuracyMeters: 18,
          locationName: 'HITEC City Main Rd, Hyderabad',
          lastGnssFixIso: minsAgoIso(2),
          lastTripRoute: [
            [17.4310, 78.3680],
            [17.4368, 78.3724],
            [17.4435, 78.3772],
          ],
        },
      };

    case 'fault':
      return {
        id: 'NMC-0507',
        nickname: 'Pack Delta-07',
        capacityAh: 45,
        assignedCustomerEmail: email,
        rawStatus: 'fault',
        soc: 51,
        terminalVoltage: 59.4,
        currentAmps: 0.0,
        faultCode: 'BMS-OT-04',
        faultMessage: 'Pack temperature threshold exceeded on Daly BMS sensor B2',
        lastSeenIso: minsAgoIso(1),
        lastUpdatedIso: minsAgoIso(1),
        trip: {
          lastTripDistanceKm: 24.1,
          gnssDistanceKm: 22.9,
          estimatedDistanceKm: 1.2,
          gnssSharePct: 95.0,
          estimatedSharePct: 5.0,
          calibrationKWhPerKm: 28.0,
          lifetimeOdometerKm: 3810.5,
        },
        location: {
          lat: 13.0067,
          lng: 80.2206,
          accuracyMeters: 11,
          locationName: 'Guindy Industrial Yard, Chennai',
          lastGnssFixIso: minsAgoIso(1),
        },
      };

    case 'offline':
      return {
        id: 'NMC-0619',
        nickname: 'Pack Horizon-19',
        capacityAh: 45,
        assignedCustomerEmail: email,
        rawStatus: 'idle',
        soc: 46,
        terminalVoltage: 58.9,
        currentAmps: 0.0,
        faultCode: null,
        faultMessage: null,
        lastSeenIso: minsAgoIso(24),
        lastUpdatedIso: minsAgoIso(24),
        trip: {
          lastTripDistanceKm: 37.5,
          gnssDistanceKm: 33.0,
          estimatedDistanceKm: 4.5,
          gnssSharePct: 88.0,
          estimatedSharePct: 12.0,
          calibrationKWhPerKm: 28.6,
          lifetimeOdometerKm: 4920.3,
        },
        location: {
          lat: 19.1136,
          lng: 72.8697,
          accuracyMeters: 35,
          locationName: 'Andheri East Depot, Mumbai',
          lastGnssFixIso: minsAgoIso(24),
        },
      };

    case 'no_gps':
      return {
        id: 'NMC-0703',
        nickname: 'Pack Signal-03',
        capacityAh: 40,
        assignedCustomerEmail: email,
        rawStatus: 'discharging',
        soc: 72,
        terminalVoltage: 62.6,
        currentAmps: -8.5,
        faultCode: null,
        faultMessage: null,
        lastSeenIso: minsAgoIso(2),
        lastUpdatedIso: minsAgoIso(2),
        trip: {
          lastTripDistanceKm: 29.0,
          gnssDistanceKm: 19.4,
          estimatedDistanceKm: 9.6,
          gnssSharePct: 66.9,
          estimatedSharePct: 33.1,
          calibrationKWhPerKm: 27.4,
          lifetimeOdometerKm: 1844.0,
        },
        location: {
          lat: null,
          lng: null,
          accuracyMeters: null,
          locationName: null,
          lastGnssFixIso: null,
        },
      };
  }
}
