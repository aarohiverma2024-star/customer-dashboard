import { useState } from 'react';
import { BatteryStatus, CustomerBattery } from '../types/customer';
import {
  explainCurrentDirection,
  formatDateTimeIST,
  formatRelativeAge,
  STATUS_APPEARANCE,
} from '../utils/formatters';
import { StatusIndicator } from './StatusIndicator';

interface BatteryInstrumentProps {
  battery: CustomerBattery;
  effectiveStatus: BatteryStatus;
  lowThresholdPct: number;
  referenceNowMs: number;
}

const METER_SEGMENTS = 20; // Exact 5% per calibrated step

export function BatteryInstrument({
  battery,
  effectiveStatus,
  lowThresholdPct,
  referenceNowMs,
}: BatteryInstrumentProps) {
  const [showVoltageInfo, setShowVoltageInfo] = useState(false);

  const isOffline = effectiveStatus === 'offline';
  const meta = STATUS_APPEARANCE[effectiveStatus];
  const clampedSoc = Math.max(0, Math.min(100, battery.soc));
  const clampedLow = Math.max(5, Math.min(95, lowThresholdPct));

  const absCurrent = Math.abs(battery.currentAmps);
  const currentSign =
    absCurrent < 0.05 ? '' : battery.currentAmps > 0 ? '+' : '−';
  const currentNum = absCurrent < 0.05 ? '0.0' : absCurrent.toFixed(1);

  const currentColor = isOffline
    ? 'text-[#94A3B8]'
    : battery.currentAmps > 0.2
    ? 'text-[#059669]'
    : battery.currentAmps < -0.2
    ? 'text-[#2563EB]'
    : 'text-[#101B2D]';

  const fillHex = isOffline ? '#94A3B8' : meta.hex;

  return (
    <section
      aria-label="Battery state of charge and telemetry"
      className="bg-white border border-[#E6EAF0] rounded-[12px] overflow-hidden"
    >
      {/* Pack Identity & Connection Health */}
      <div className="px-5 pt-5 pb-3 sm:px-7 sm:pt-6 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-[20px] sm:text-[23px] font-semibold text-[#101B2D] tracking-[-0.025em] leading-tight truncate">
            {battery.nickname}
          </h1>
          <div className="mt-1 flex items-center gap-x-1.5 gap-y-0.5 flex-wrap font-mono text-[11.5px] text-[#536278]">
            <span className="font-medium text-[#101B2D] whitespace-nowrap">
              {battery.id}
            </span>
            <span className="text-[#CBD5E1]">·</span>
            <span className="whitespace-nowrap">60V 16S</span>
            <span className="text-[#CBD5E1]">·</span>
            <span className="whitespace-nowrap">{battery.capacityAh}Ah</span>
          </div>
        </div>

        <div className="text-right shrink-0 space-y-1">
          <StatusIndicator status={effectiveStatus} />
          <div className="font-mono text-[10.5px] text-[#536278] tabular-nums">
            {isOffline
              ? `Offline · ${formatRelativeAge(battery.lastSeenIso, referenceNowMs)}`
              : `Connected · ${formatRelativeAge(battery.lastUpdatedIso, referenceNowMs)}`}
          </div>
        </div>
      </div>

      {/* Primary SOC Figure & 20-Segment Calibrated Meter */}
      <div className="px-5 pb-5 sm:px-7 sm:pb-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pt-1">
          <div className="flex items-start gap-1">
            <span
              className={`font-display text-[64px] sm:text-[78px] font-semibold leading-[0.88] tracking-[-0.045em] tabular-nums transition-colors duration-200 ${
                isOffline ? 'text-[#94A3B8]' : 'text-[#101B2D]'
              }`}
            >
              {Math.round(clampedSoc)}
            </span>
            <span
              className={`font-display text-[22px] sm:text-[26px] font-medium leading-none pt-1.5 tabular-nums ${
                isOffline ? 'text-[#94A3B8]' : 'text-[#536278]'
              }`}
            >
              %
            </span>
          </div>

          <div className="sm:text-right max-w-xs space-y-1 pb-0.5">
            <p
              className={`text-[13.5px] font-medium leading-snug ${
                isOffline ? 'text-[#536278]' : 'text-[#101B2D]'
              }`}
            >
              {isOffline
                ? `${meta.plainSummary} — showing last known values`
                : meta.plainSummary}
            </p>
            <p className="text-[11.5px] text-[#8492A6] leading-relaxed">
              Coulomb-counted from Daly BMS current, recalibrated at rest
            </p>
          </div>
        </div>

        {/* 20-Step Precision Meter (5% per segment) */}
        <div
          className="space-y-2"
          role="img"
          aria-label={`State of charge ${Math.round(clampedSoc)} percent`}
        >
          <div className="relative">
            <div
              className="grid gap-[3px] sm:gap-1 h-[18px]"
              style={{ gridTemplateColumns: 'repeat(20, minmax(0, 1fr))' }}
            >
              {Array.from({ length: METER_SEGMENTS }).map((_, idx) => {
                const segStart = idx * 5;
                const segFillRatio = Math.max(
                  0,
                  Math.min(1, (clampedSoc - segStart) / 5)
                );

                return (
                  <div
                    key={idx}
                    className="relative h-full rounded-[2px] bg-[#E8EDF4] overflow-hidden"
                  >
                    {segFillRatio > 0 && (
                      <div
                        className="h-full"
                        style={{
                          width: `${segFillRatio * 100}%`,
                          backgroundColor: fillHex,
                        }}
                      />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Low Battery Threshold Datum Tick */}
            <span
              aria-hidden="true"
              title={`Low battery threshold: ${lowThresholdPct}%`}
              className="absolute -bottom-1.5 w-[1.5px] h-2 bg-[#64748B]"
              style={{ left: `${clampedLow}%` }}
            />
          </div>

          <div className="relative flex items-center justify-between pt-0.5 font-mono text-[10px] text-[#8492A6] tabular-nums">
            <span>0%</span>
            <span
              className="absolute -translate-x-1/2 text-[#536278]"
              style={{ left: `${clampedLow}%` }}
            >
              {lowThresholdPct}% Low
            </span>
            <span>50%</span>
            <span>100%</span>
          </div>
        </div>
      </div>

      {/* Integrated Electrical Telemetry Strip */}
      <div className="border-t border-[#E6EAF0] bg-[#FAFBFD]">
        <div className="grid grid-cols-2 divide-x divide-[#E6EAF0]">
          {/* Terminal Voltage */}
          <div className="px-5 py-4 sm:px-7 sm:py-5 space-y-1.5">
            <div className="text-[12px] font-medium text-[#536278]">
              Terminal Voltage
            </div>
            <div className="flex items-baseline gap-1 tabular-nums">
              <span
                className={`font-display text-[26px] sm:text-[32px] font-semibold tracking-[-0.03em] leading-none ${
                  isOffline ? 'text-[#94A3B8]' : 'text-[#101B2D]'
                }`}
              >
                {battery.terminalVoltage.toFixed(1)}
              </span>
              <span
                className={`font-mono text-[13px] ${
                  isOffline ? 'text-[#94A3B8]' : 'text-[#536278]'
                }`}
              >
                V
              </span>
            </div>
            <div className="text-[11.5px] text-[#536278] flex items-center gap-1.5 flex-wrap">
              <span>{isOffline ? 'Last known voltage' : 'Daly BMS terminal'}</span>
              <button
                type="button"
                onClick={() => setShowVoltageInfo((v) => !v)}
                aria-expanded={showVoltageInfo}
                className="font-medium text-[#356AE6] hover:text-[#2857C8] underline underline-offset-2 cursor-pointer"
              >
                {showVoltageInfo ? 'Hide' : 'Info'}
              </button>
            </div>
          </div>

          {/* Current */}
          <div className="px-5 py-4 sm:px-7 sm:py-5 space-y-1.5">
            <div className="text-[12px] font-medium text-[#536278]">Current</div>
            <div className="flex items-baseline gap-1 tabular-nums">
              <span
                className={`font-display text-[26px] sm:text-[32px] font-semibold tracking-[-0.03em] leading-none ${currentColor}`}
              >
                {currentSign}
                {currentNum}
              </span>
              <span
                className={`font-mono text-[13px] ${
                  isOffline ? 'text-[#94A3B8]' : 'text-[#536278]'
                }`}
              >
                A
              </span>
            </div>
            <div className="text-[11.5px] text-[#536278]">
              {explainCurrentDirection(battery.currentAmps, isOffline)}
            </div>
          </div>
        </div>

        {showVoltageInfo && (
          <div className="px-5 sm:px-7 py-3 border-t border-[#E6EAF0] bg-white text-[12px] text-[#536278] leading-relaxed">
            Pack terminal voltage is measured live by the Daly BMS. During charging and
            discharging it differs from resting voltage.
          </div>
        )}
      </div>

      {/* Timestamp & Freshness Provenance Footer */}
      <div className="px-5 sm:px-7 py-2.5 border-t border-[#E6EAF0] bg-white flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#536278] tabular-nums">
        <span>
          {isOffline ? 'Last seen: ' : 'Last updated: '}
          <span className="font-medium text-[#101B2D]">
            {formatDateTimeIST(
              isOffline ? battery.lastSeenIso : battery.lastUpdatedIso
            )}
          </span>
        </span>
        <span className={isOffline ? 'text-[#334155] font-medium' : 'text-[#8492A6]'}>
          {isOffline ? 'Stale (>10 min)' : 'Daly BMS'}
        </span>
      </div>
    </section>
  );
}
