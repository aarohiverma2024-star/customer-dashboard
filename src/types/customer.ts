export type BatteryStatus =
  | 'charging'
  | 'discharging'
  | 'idle'
  | 'low'
  | 'fault'
  | 'offline';

export type CustomerTab = 'home' | 'location' | 'trips' | 'account';

export interface ChargePoint {
  time: string; // HH:mm IST
  terminalVoltage: number; // V
  current: number; // A (+ charging, - discharging)
}

export interface LastChargeSession {
  startTimeIso: string;
  endTimeIso: string;
  durationMins: number;
  startSoc: number;
  endSoc: number;
  energyAddedKwh: number;
}

export interface CustomerTripSummary {
  lastTripDistanceKm: number;
  gnssDistanceKm: number;
  estimatedDistanceKm: number;
  gnssSharePct: number;
  estimatedSharePct: number;
  calibrationKWhPerKm?: number | null;
  // Populated/rendered ONLY when FEATURE_FLAGS.showLifetimeOdometer is explicitly enabled
  lifetimeOdometerKm?: number | null;
}

export interface CustomerLocation {
  lat: number | null;
  lng: number | null;
  accuracyMeters: number | null;
  locationName: string | null;
  lastGnssFixIso: string | null;
  lastTripRoute?: [number, number][];
}

export interface CustomerBattery {
  id: string;
  nickname: string;
  capacityAh: 40 | 45 | null;
  assignedCustomerEmail: string;
  rawStatus: BatteryStatus;
  soc: number;
  terminalVoltage: number;
  currentAmps: number;
  faultCode: string | null;
  faultMessage: string | null;
  lastSeenIso: string;
  lastUpdatedIso: string;
  trip: CustomerTripSummary;
  location: CustomerLocation;
  chargeHistory?: ChargePoint[];
  lastChargeSession?: LastChargeSession | null;
}

export interface CustomerAlert {
  id: string;
  type: 'low' | 'fault' | 'offline';
  title: string;
  whatHappened: string;
  whatItMeans: string;
  actionGuidance: string;
  actionRequired: boolean;
  timestampIso: string;
}
