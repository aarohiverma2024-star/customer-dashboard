/**
 * Feature flags governing items marked "To confirm" or "Admin-only by default"
 * in Section 8 & Section 9 of the NMC Battery Pack Monitoring Plan.
 *
 * All three remain DISABLED by default until explicit client confirmation.
 */
export const FEATURE_FLAGS = {
  showChargeGraph: import.meta.env.VITE_ENABLE_CHARGE_GRAPH === 'true',
  showLastChargeTime: import.meta.env.VITE_ENABLE_LAST_CHARGE_TIME === 'true',
  showLifetimeOdometer: import.meta.env.VITE_ENABLE_LIFETIME_ODOMETER === 'true',
} as const;

export const DEFAULT_LOW_BATTERY_THRESHOLD_PCT = 20;
export const OFFLINE_TIMEOUT_MINS = 10;
