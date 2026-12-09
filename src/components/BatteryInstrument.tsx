import { useState } from 'react';
import { ArrowUpRight, MapPin, Route, Zap } from 'lucide-react';
import { BatteryStatus, CustomerBattery } from '../types/customer';
import {
  explainCurrentDirection,
  formatDateTimeIST,
  formatKm,
  formatRelativeAge,
  isTimestampStale,
  STATUS_APPEARANCE,
} from '../utils/formatters';
import { StatusIndicator } from './StatusIndicator';

interface BatteryInstrumentProps {
  battery: CustomerBattery;
  effectiveStatus: BatteryStatus;
  lowThresholdPct: number | null;
  referenceNowMs: number;
  onOpenLocation: () => void;
  onOpenTrips: () => void;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy - r * Math.sin(rad),
  };
}

function describeArc(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number
): string {
  const start = polarToCartesian(cx, cy, r, startDeg);
  const end = polarToCartesian(cx, cy, r, endDeg);
  const sweepAngle = Math.abs(startDeg - endDeg);
  const largeArcFlag = sweepAngle > 180 ? 1 : 0;
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArcFlag} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

/**
 * Dual-segment thick rounded-cap semi-circular arch gauge matching
 * Screen 3 ("Security status / 78%") of the Dribbble reference,
 * coloured strictly with the NMC PDF status colour mapping.
 */
function ArchSocGauge({
  soc,
  status,
  activeHex,
  isOffline,
}: {
  soc: number;
  status: BatteryStatus;
  activeHex: string;
  isOffline: boolean;
}) {
  const clamped = Math.max(0, Math.min(100, soc));
  const meta = STATUS_APPEARANCE[status];
  const cx = 130;
  const cy = 118;
  const r = 88;
  const remainingColor = isOffline ? '#D1D5DB' : '#222326';
  const fillColor = isOffline ? '#374151' : activeHex;

  const gapDeg = clamped > 4 && clamped < 96 ? 20 : 0;
  const activeSweep = (clamped / 100) * (180 - gapDeg);

  const leftEndDeg = 180 - activeSweep;
  const rightStartDeg = leftEndDeg - gapDeg;

  return (
    <div className="relative flex flex-col items-center">
      <svg
        viewBox="0 0 260 138"
        className="w-full max-w-[262px] h-auto overflow-visible select-none"
        role="img"
        aria-label={`State of charge ${Math.round(clamped)} percent, ${meta.label}`}
      >
        {/* Active SOC Arc in NMC PDF Status Colour */}
        {clamped > 0.5 && (
          <path
            d={describeArc(cx, cy, r, 180, Math.max(0, leftEndDeg))}
            fill="none"
            stroke={fillColor}
            strokeWidth="21"
            strokeLinecap="round"
          />
        )}

        {/* Remaining Capacity Charcoal / Neutral Grey Arc */}
        {clamped < 99.5 && rightStartDeg > 1 && (
          <path
            d={describeArc(cx, cy, r, rightStartDeg, 0)}
            fill="none"
            stroke={remainingColor}
            strokeWidth="21"
            strokeLinecap="round"
          />
        )}
      </svg>

      {/* Centered SOC Numeral & Accessible Status Pill inside the Arch */}
      <div className="-mt-[70px] flex flex-col items-center text-center pb-1">
        <div
          className={`font-display text-[40px] sm:text-[44px] font-normal leading-none tracking-[-0.03em] tabular-nums ${
            isOffline ? 'text-[#6B7280]' : 'text-[#090909]'
          }`}
        >
          {Math.round(clamped)}%
        </div>
        <div className="mt-2">
          <StatusIndicator status={status} size="sm" />
        </div>
      </div>
    </div>
  );
}

export function BatteryInstrument({
  battery,
  effectiveStatus,
  referenceNowMs,
  onOpenLocation,
  onOpenTrips,
}: BatteryInstrumentProps) {
  const [showVoltageInfo, setShowVoltageInfo] = useState(false);

  const isOffline = effectiveStatus === 'offline';
  const meta = STATUS_APPEARANCE[effectiveStatus];
  const clampedSoc = Math.max(0, Math.min(100, battery.soc));

  const absCurrent = Math.abs(battery.currentAmps);
  const currentSign =
    absCurrent < 0.05 ? '' : battery.currentAmps > 0 ? '+' : '−';
  const currentNum = absCurrent < 0.05 ? '0.0' : absCurrent.toFixed(1);

  // Strict NMC PDF status colour alignment for live vs greyed-out offline current
  const currentTone =
    effectiveStatus === 'offline'
      ? 'text-[#6B7280]'
      : effectiveStatus === 'charging'
      ? 'text-[#4ADE80]'
      : effectiveStatus === 'discharging'
      ? 'text-[#60A5FA]'
      : effectiveStatus === 'low'
      ? 'text-[#FBBF24]'
      : effectiveStatus === 'fault'
      ? 'text-[#FCA5A5]'
      : 'text-[#D1D5DB]';

  const hasCoords =
    battery.location.lat != null && battery.location.lng != null;
  const isGpsStale =
    isOffline ||
    isTimestampStale(battery.location.lastGnssFixIso, referenceNowMs);

  const locationFreshnessLabel = !hasCoords
    ? 'Unavailable'
    : isGpsStale
    ? `Stale · ${formatRelativeAge(battery.location.lastGnssFixIso, referenceNowMs)}`
    : `Recent · ${formatRelativeAge(battery.location.lastGnssFixIso, referenceNowMs)}`;

  return (
    <div className="space-y-4">
      {/* Editorial Title Block Directly on the Warm Cream Canvas */}
      <div className="px-1 pt-1 pb-0.5 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-[32px] sm:text-[38px] font-light text-[#090909] tracking-[-0.028em] leading-[1.08] truncate">
            {battery.nickname}
          </h1>
          <div className="mt-1 text-[12px] text-[#5C6472] tabular-nums truncate">
            60V NMC · 16S 21700
            {battery.capacityAh ? ` · ${battery.capacityAh}Ah` : ''} · Daly BMS
          </div>
        </div>
      </div>

      {/* Upper Soft-White Vessel — State of Charge Arch Gauge (Dribbble Screen 3 Top) */}
      <section
        aria-label="State of Charge"
        className="nmc-vessel-light rounded-[28px] px-6 pt-6 pb-6 text-center space-y-2"
      >
        <div className="flex items-center justify-center">
          <h2 className="font-display text-[21px] font-normal text-[#090909]">
            State of Charge
          </h2>
        </div>

        <ArchSocGauge
          soc={clampedSoc}
          status={effectiveStatus}
          activeHex={meta.hex}
          isOffline={isOffline}
        />

        <p className="text-[12.5px] text-[#5C6472] max-w-xs mx-auto leading-relaxed pt-1">
          {isOffline
            ? `${meta.plainSummary} — showing last known SOC`
            : meta.plainSummary}
        </p>
        <p className="text-[11px] text-[#8A887C]">
          Coulomb-counted via Daly BMS, recalibrated at rest
        </p>

        <div className="pt-2.5 mt-1 border-t border-[#ECEAD9] flex items-center justify-between text-[11px] text-[#7A786E] tabular-nums">
          <span>{isOffline ? 'Last seen' : 'Last updated'}</span>
          <span className="font-mono text-[#5C6472]">
            {formatDateTimeIST(
              isOffline ? battery.lastSeenIso : battery.lastUpdatedIso
            )}
          </span>
        </div>
      </section>

      {/* Lower Deep-Obsidian Vessel — Pack Telemetry & Quick Rows (Dribbble Screen 3 Bottom) */}
      <section
        aria-label="Battery electrical telemetry"
        className="nmc-vessel-dark rounded-[28px] px-5 py-6 sm:px-7 sm:py-7 space-y-5"
      >
        <div className="flex items-baseline justify-between gap-3">
          <h2
            className={`font-display text-[19px] font-normal ${
              isOffline ? 'text-[#9CA3AF]' : 'text-[#F6F5EE]'
            }`}
          >
            {isOffline ? 'Last Known Telemetry' : 'Battery Telemetry'}
          </h2>
          <span
            className={`font-display text-[26px] font-light tracking-[-0.02em] tabular-nums ${
              isOffline ? 'text-[#6B7280]' : 'text-[#F6F5EE]/90'
            }`}
          >
            {battery.capacityAh ? `60V/${battery.capacityAh}Ah` : '60V · 16S'}
          </span>
        </div>

        {/* Primary Electrical Readout: Terminal Voltage & Current */}
        <div className="grid grid-cols-2 gap-3 pt-0.5">
          <div
            className={`rounded-[20px] px-4 py-3.5 space-y-1 ${
              isOffline
                ? 'bg-white/[0.03] border border-white/[0.06]'
                : 'bg-white/[0.055]'
            }`}
          >
            <div className="text-[11.5px] text-[#9CA3AF]">Terminal Voltage</div>
            <div className="flex items-baseline gap-1 tabular-nums">
              <span
                className={`font-display text-[27px] sm:text-[31px] font-normal tracking-[-0.025em] leading-none ${
                  isOffline ? 'text-[#6B7280]' : 'text-[#F6F5EE]'
                }`}
              >
                {battery.terminalVoltage.toFixed(1)}
              </span>
              <span
                className={`font-mono text-[12.5px] ${
                  isOffline ? 'text-[#6B7280]' : 'text-[#AFAE9E]'
                }`}
              >
                V
              </span>
            </div>
            <div className="text-[11px] text-[#9CA3AF] flex items-center gap-1.5 flex-wrap pt-0.5">
              <span>{isOffline ? 'Last known · Stale' : 'Daly BMS pack'}</span>
              <button
                type="button"
                onClick={() => setShowVoltageInfo((v) => !v)}
                aria-expanded={showVoltageInfo}
                className="text-[#D6D4C8] hover:text-white underline underline-offset-2 cursor-pointer"
              >
                {showVoltageInfo ? 'Hide' : 'Info'}
              </button>
            </div>
          </div>

          <div
            className={`rounded-[20px] px-4 py-3.5 space-y-1 ${
              isOffline
                ? 'bg-white/[0.03] border border-white/[0.06]'
                : 'bg-white/[0.055]'
            }`}
          >
            <div className="text-[11.5px] text-[#9CA3AF]">Current</div>
            <div className="flex items-baseline gap-1 tabular-nums">
              <span
                className={`font-display text-[27px] sm:text-[31px] font-normal tracking-[-0.025em] leading-none ${currentTone}`}
              >
                {currentSign}
                {currentNum}
              </span>
              <span
                className={`font-mono text-[12.5px] ${
                  isOffline ? 'text-[#6B7280]' : 'text-[#AFAE9E]'
                }`}
              >
                A
              </span>
            </div>
            <div className="text-[11px] text-[#9CA3AF] pt-0.5">
              {explainCurrentDirection(battery.currentAmps, isOffline)}
            </div>
          </div>
        </div>

        {showVoltageInfo && (
          <div className="rounded-[16px] bg-white/[0.06] px-4 py-3 text-[12px] text-[#D6D4C8] leading-relaxed">
            Terminal Voltage is measured live at the pack terminals by the Daly BMS.
            During charging and discharging it differs from resting voltage.
          </div>
        )}

        {/* Medallion List Rows matching Dribbble Screen 3 Session List */}
        <div className="divide-y divide-white/[0.08]">
          {/* Charging Status Row */}
          <div className="py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 border"
                style={{
                  backgroundColor: `${meta.hex}22`,
                  borderColor: `${meta.hex}66`,
                  color: isOffline ? '#9CA3AF' : meta.hex,
                }}
              >
                <Zap className="w-4 h-4" strokeWidth={1.9} />
              </div>
              <div className="min-w-0">
                <div
                  className={`text-[14px] font-medium truncate ${
                    isOffline ? 'text-[#9CA3AF]' : 'text-[#F6F5EE]'
                  }`}
                >
                  Charging status
                </div>
                <div className="text-[12px] text-[#9CA3AF] truncate">
                  16S 21700 · {isOffline ? 'Stale (>10m)' : 'Live BMS'}
                </div>
              </div>
            </div>
            <StatusIndicator status={effectiveStatus} size="sm" variant="dark" />
          </div>

          {/* Last Trip Preview Row */}
          <button
            type="button"
            onClick={onOpenTrips}
            className="w-full py-3.5 flex items-center justify-between gap-3 text-left group cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                  isOffline
                    ? 'bg-[#374151] text-[#9CA3AF]'
                    : 'bg-[#F2EFE2] text-[#090909] group-hover:bg-white'
                }`}
              >
                <Route className="w-4 h-4" strokeWidth={1.75} />
              </div>
              <div className="min-w-0">
                <div
                  className={`text-[14px] font-medium tabular-nums ${
                    isOffline ? 'text-[#8E929B]' : 'text-[#F6F5EE]'
                  }`}
                >
                  Last trip · {formatKm(battery.trip.lastTripDistanceKm)}
                </div>
                <div className="text-[12px] text-[#9CA3AF] tabular-nums">
                  {battery.trip.estimatedSharePct.toFixed(0)}% estimated share ·{' '}
                  {battery.trip.gnssSharePct.toFixed(0)}% GPS
                </div>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 text-[12px] text-[#D6D4C8] group-hover:text-white shrink-0">
              <span>Trips</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </span>
          </button>

          {/* Last Known Location Preview Row */}
          <button
            type="button"
            onClick={onOpenLocation}
            className="w-full pt-3.5 pb-1 flex items-center justify-between gap-3 text-left group cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                  isOffline
                    ? 'bg-[#374151] text-[#9CA3AF]'
                    : 'bg-[#F2EFE2] text-[#090909] group-hover:bg-white'
                }`}
              >
                <MapPin className="w-4 h-4" strokeWidth={1.75} />
              </div>
              <div className="min-w-0">
                <div
                  className={`text-[14px] font-medium truncate ${
                    isOffline ? 'text-[#8E929B]' : 'text-[#F6F5EE]'
                  }`}
                >
                  {hasCoords
                    ? battery.location.locationName ??
                      `${battery.location.lat!.toFixed(4)}°, ${battery.location.lng!.toFixed(4)}°`
                    : 'Last known location unavailable'}
                </div>
                <div className="text-[12px] text-[#9CA3AF] truncate tabular-nums">
                  {battery.location.lastGnssFixIso
                    ? `Fix ${formatDateTimeIST(battery.location.lastGnssFixIso)}`
                    : 'Awaiting 1-min wake GNSS fix'}
                </div>
              </div>
            </div>
            <div className="text-right shrink-0">
              <div className="inline-flex items-center gap-1 text-[12px] text-[#D6D4C8] group-hover:text-white">
                <span>Map</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </div>
              <div className="text-[10.5px] text-[#9CA3AF] tabular-nums">
                {locationFreshnessLabel}
              </div>
            </div>
          </button>
        </div>

        {/* Bottom Timestamp Provenance */}
        <div className="pt-2 border-t border-white/[0.08] flex items-center justify-between font-mono text-[10.5px] text-[#9CA3AF] tabular-nums">
          <span>
            {isOffline ? 'Last seen: ' : 'Last updated: '}
            {formatDateTimeIST(
              isOffline ? battery.lastSeenIso : battery.lastUpdatedIso
            )}
          </span>
          <span>{isOffline ? 'Offline (>10m)' : 'IST · 24H'}</span>
        </div>
      </section>
    </div>
  );
}
