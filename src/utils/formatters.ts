import { BatteryStatus, CustomerAlert, CustomerBattery } from '../types/customer';
import { OFFLINE_TIMEOUT_MINS } from '../config/features';

/**
 * Format an ISO timestamp as DD-MM-YYYY in IST (Asia/Kolkata).
 */
export function formatDateIST(iso: string | null | undefined): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).formatToParts(date);

  const day = parts.find((p) => p.type === 'day')?.value ?? '01';
  const month = parts.find((p) => p.type === 'month')?.value ?? '01';
  const year = parts.find((p) => p.type === 'year')?.value ?? '2026';
  return `${day}-${month}-${year}`;
}

/**
 * Format an ISO timestamp in 24-hour HH:mm IST format.
 */
export function formatTimeIST(iso: string | null | undefined): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  const timeStr = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
  return `${timeStr} IST`;
}

/**
 * Combined DD-MM-YYYY, HH:mm IST
 */
export function formatDateTimeIST(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = formatDateIST(iso);
  const t = formatTimeIST(iso);
  if (d === '—' || t === '—') return '—';
  return `${d}, ${t}`;
}

export function formatRelativeAge(
  iso: string | null | undefined,
  referenceNowMs: number
): string {
  if (!iso) return '—';
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return '—';
  const diffMins = Math.max(0, Math.round((referenceNowMs - ts) / 60000));
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} min ago`;
  const hours = Math.floor(diffMins / 60);
  const mins = diffMins % 60;
  if (hours < 24) return mins > 0 ? `${hours}h ${mins}m ago` : `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

/**
 * Check whether an ISO timestamp is older than the 10-minute staleness threshold.
 */
export function isTimestampStale(
  iso: string | null | undefined,
  referenceNowMs: number = Date.now(),
  staleMins: number = OFFLINE_TIMEOUT_MINS
): boolean {
  if (!iso) return true;
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return true;
  return referenceNowMs - ts >= staleMins * 60_000;
}

/**
 * Enforce the PDF's 10-minute offline rule and server-configured low-battery threshold.
 * Note: Per Section 7 ("Low battery threshold (to set)"), no threshold is fabricated
 * on the frontend when lowThresholdPct is null; backend rawStatus === 'low' is always respected.
 */
export function deriveEffectiveStatus(
  battery: CustomerBattery,
  lowThresholdPct: number | null,
  referenceNowMs: number = Date.now(),
  offlineMins: number = OFFLINE_TIMEOUT_MINS
): BatteryStatus {
  const staleByAge = isTimestampStale(
    battery.lastSeenIso,
    referenceNowMs,
    offlineMins
  );

  if (battery.rawStatus === 'offline' || staleByAge) {
    return 'offline';
  }
  if (battery.rawStatus === 'fault') {
    return 'fault';
  }
  if (
    battery.rawStatus === 'low' ||
    (lowThresholdPct != null &&
      battery.soc < lowThresholdPct &&
      battery.rawStatus !== 'charging')
  ) {
    return 'low';
  }
  return battery.rawStatus;
}

/**
 * Plain-language alerts strictly derived from real battery conditions.
 * Never generates false alerts or unconfirmed threshold numbers.
 */
export function buildCustomerAlerts(
  battery: CustomerBattery,
  status: BatteryStatus,
  lowThresholdPct: number | null
): CustomerAlert[] {
  const alerts: CustomerAlert[] = [];

  if (status === 'fault') {
    alerts.push({
      id: `fault-${battery.id}`,
      type: 'fault',
      title: 'Battery fault reported',
      whatHappened:
        'A battery fault has been reported. Please contact your fleet administrator.',
      whatItMeans: battery.faultMessage
        ? `Your Daly BMS reported ${battery.faultCode ? `${battery.faultCode}: ` : ''}${battery.faultMessage}.`
        : 'The battery management system detected an abnormal reading and may limit charging or output.',
      actionGuidance: `Share Battery ID ${battery.id} with your fleet administrator before continuing use.`,
      actionRequired: true,
      timestampIso: battery.lastUpdatedIso,
    });
  }

  if (status === 'offline') {
    alerts.push({
      id: `offline-${battery.id}`,
      type: 'offline',
      title: 'Pack offline',
      whatHappened:
        'Your battery has not reported recently. Showing the last known readings.',
      whatItMeans:
        'The pack has not sent telemetry for at least 10 minutes. Displayed values may not reflect its current state.',
      actionGuidance:
        'No immediate action needed if the pack is parked indoors or out of cellular coverage. Readings will refresh automatically once reconnected.',
      actionRequired: false,
      timestampIso: battery.lastSeenIso,
    });
  }

  if (status === 'low') {
    alerts.push({
      id: `low-${battery.id}`,
      type: 'low',
      title: 'Low battery',
      whatHappened: 'Your battery charge is running low.',
      whatItMeans:
        lowThresholdPct != null
          ? `State of charge is ${Math.round(battery.soc)}%, which is below the ${lowThresholdPct}% low-battery threshold.`
          : `State of charge is ${Math.round(battery.soc)}%, which has triggered a low-battery status.`,
      actionGuidance:
        'Plan a charging session soon to avoid unexpected range loss.',
      actionRequired: true,
      timestampIso: battery.lastUpdatedIso,
    });
  }

  return alerts;
}

export function formatVoltage(v: number): string {
  return `${v.toFixed(1)} V`;
}

export function formatCurrent(amps: number): string {
  if (Math.abs(amps) < 0.05) return '0.0 A';
  const sign = amps > 0 ? '+' : '−';
  return `${sign}${Math.abs(amps).toFixed(1)} A`;
}

export function formatKm(km: number): string {
  return `${km.toLocaleString('en-IN', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })} km`;
}

export interface StatusAppearance {
  label: string;
  plainSummary: string;
  hex: string;
  surfaceBg: string;
  border: string;
  text: string;
  dot: string;
  darkSurfaceBg: string;
  darkBorder: string;
  darkText: string;
  darkDot: string;
  trackFill: string;
}

/**
 * Accessible shades faithfully representing the status colour names
 * specified in the NMC Battery Pack Monitoring PDF:
 * Charging -> Green | Discharging -> Blue | Idle -> Grey
 * Low -> Amber | Fault -> Red | Offline -> Dark grey
 */
export const STATUS_APPEARANCE: Record<BatteryStatus, StatusAppearance> = {
  charging: {
    label: 'Charging',
    plainSummary: 'Charge current is flowing into the pack',
    hex: '#16A34A',
    surfaceBg: 'bg-[#DCFCE7]',
    border: 'border-[#86EFAC]',
    text: 'text-[#14532D]',
    dot: 'bg-[#16A34A]',
    darkSurfaceBg: 'bg-[#16A34A]/20',
    darkBorder: 'border-[#22C55E]/40',
    darkText: 'text-[#4ADE80]',
    darkDot: 'bg-[#22C55E]',
    trackFill: '#16A34A',
  },
  discharging: {
    label: 'Discharging',
    plainSummary: 'Current is flowing out of the pack (vehicle in use)',
    hex: '#2563EB',
    surfaceBg: 'bg-[#DBEAFE]',
    border: 'border-[#93C5FD]',
    text: 'text-[#1E3A8A]',
    dot: 'bg-[#2563EB]',
    darkSurfaceBg: 'bg-[#2563EB]/20',
    darkBorder: 'border-[#60A5FA]/45',
    darkText: 'text-[#93C5FD]',
    darkDot: 'bg-[#3B82F6]',
    trackFill: '#2563EB',
  },
  idle: {
    label: 'Idle',
    plainSummary: 'No significant current, vehicle not moving',
    hex: '#6B7280',
    surfaceBg: 'bg-[#F3F4F6]',
    border: 'border-[#D1D5DB]',
    text: 'text-[#374151]',
    dot: 'bg-[#6B7280]',
    darkSurfaceBg: 'bg-[#6B7280]/25',
    darkBorder: 'border-[#9CA3AF]/40',
    darkText: 'text-[#E5E7EB]',
    darkDot: 'bg-[#9CA3AF]',
    trackFill: '#6B7280',
  },
  low: {
    label: 'Low',
    plainSummary: 'Battery % below the low threshold',
    hex: '#D97706',
    surfaceBg: 'bg-[#FEF3C7]',
    border: 'border-[#F59E0B]',
    text: 'text-[#92400E]',
    dot: 'bg-[#D97706]',
    darkSurfaceBg: 'bg-[#D97706]/22',
    darkBorder: 'border-[#F59E0B]/45',
    darkText: 'text-[#FBBF24]',
    darkDot: 'bg-[#F59E0B]',
    trackFill: '#D97706',
  },
  fault: {
    label: 'Fault',
    plainSummary: 'BMS or sensor fault reported',
    hex: '#DC2626',
    surfaceBg: 'bg-[#FEE2E2]',
    border: 'border-[#FCA5A5]',
    text: 'text-[#991B1B]',
    dot: 'bg-[#DC2626]',
    darkSurfaceBg: 'bg-[#DC2626]/22',
    darkBorder: 'border-[#F87171]/45',
    darkText: 'text-[#FCA5A5]',
    darkDot: 'bg-[#EF4444]',
    trackFill: '#DC2626',
  },
  offline: {
    label: 'Offline',
    plainSummary: 'No report for 10 minutes',
    hex: '#374151',
    surfaceBg: 'bg-[#374151]',
    border: 'border-[#1F2937]',
    text: 'text-[#F9FAFB]',
    dot: 'bg-[#9CA3AF]',
    darkSurfaceBg: 'bg-[#374151]',
    darkBorder: 'border-[#4B5563]',
    darkText: 'text-[#D1D5DB]',
    darkDot: 'bg-[#9CA3AF]',
    trackFill: '#374151',
  },
};

export function explainCurrentDirection(amps: number, isOffline: boolean): string {
  if (isOffline) return 'Last known current';
  if (amps > 0.2) return 'Positive · Charging';
  if (amps < -0.2) return 'Negative · Discharging';
  return 'Zero draw · Parked';
}
