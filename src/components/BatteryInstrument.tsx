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

const SERIES_TICKS = 16; // 16S 21700 NMC cell intervals

export function BatteryInstrument({
  battery,
  effectiveStatus,
  lowThresholdPct,
  referenceNowMs,
}: BatteryInstrumentProps) {
  const [showVoltageNote, setShowVoltageNote] = useState(false);

  const isOffline = effectiveStatus === 'offline';
  const meta = STATUS_APPEARANCE[effectiveStatus];
  const clampedSoc = Math.max(0, Math.min(100, battery.soc));

  const absCurrent = Math.abs(battery.currentAmps);
  const currentSign =
    absCurrent < 0.05 ? '' : battery.currentAmps > 0 ? '+' : '−';
  const currentNumberStr = absCurrent < 0.05 ? '0.0' : absCurrent.toFixed(1);

  const currentToneClass = isOffline
    ? 'text-[#94A3B8]'
    : battery.currentAmps > 0.2
    ? 'text-[#059669]'
    : battery.currentAmps < -0.2
    ? 'text-[#2563EB]'
    : 'text-[#0B1220]';

  const clampedThreshold = Math.max(5, Math.min(95, lowThresholdPct));

  return (
    <section aria-label="Battery pack overview" className="space-y-7">
      {/* Top Pack Identity & Status Datum */}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2 text-[11px] font-mono tracking-[0.04em] text-[#64748B]">
            <span className="text-[#0B1220] font-medium">{battery.id}</span>
            <span className="text-[#CBD5E1]">·</span>
            <span>60V 16S</span>
            <span className="text-[#CBD5E1]">·</span>
            <span>{battery.capacityAh}Ah</span>
          </div>
          <h1 className="text-[22px] sm:text-[25px] font-medium text-[#0B1220] tracking-[-0.028em] leading-tight truncate">
            {battery.nickname}
          </h1>
        </div>

        <div className="text-right shrink-0 pt-0.5 space-y-1">
          <StatusIndicator status={effectiveStatus} />
          <div className="text-[11px] text-[#94A3B8] tabular-nums">
            {isOffline
              ? `Seen ${formatRelativeAge(battery.lastSeenIso, referenceNowMs)}`
              : formatRelativeAge(battery.lastUpdatedIso, referenceNowMs)}
          </div>
        </div>
      </div>

      {/* Centerpiece SOC Readout & Precision 16S Horizon Scale */}
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="flex items-start gap-1.5">
            <span
              className={`text-[68px] sm:text-[82px] font-medium leading-[0.88] tracking-[-0.048em] tabular-nums transition-colors duration-300 ${
                isOffline ? 'text-[#94A3B8]' : 'text-[#0B1220]'
              }`}
            >
              {Math.round(clampedSoc)}
            </span>
            <span
              className={`text-[22px] sm:text-[25px] font-normal leading-none pt-1.5 tabular-nums ${
                isOffline ? 'text-[#94A3B8]' : 'text-[#64748B]'
              }`}
            >
              %
            </span>
          </div>

          <div className="sm:text-right max-w-xs space-y-1 pb-0.5">
            <div
              className={`text-[13.5px] font-medium leading-snug ${
                isOffline ? 'text-[#64748B]' : 'text-[#0B1220]'
              }`}
            >
              {meta.plainSummary}
            </div>
            <div className="text-[11.5px] text-[#94A3B8]">
              Coulomb-counted from Daly BMS current, recalibrated at rest
            </div>
          </div>
        </div>

        {/* Precision 16S Etched Horizon Scale */}
        <div
          className="space-y-1.5 pt-1"
          role="img"
          aria-label={`State of charge ${Math.round(clampedSoc)} percent`}
        >
          {/* 16S Cell Graduation Ruler */}
          <div className="flex items-end justify-between px-[0.5px]" aria-hidden="true">
            {Array.from({ length: SERIES_TICKS + 1 }).map((_, idx) => {
              const isMajor = idx % 4 === 0;
              return (
                <span
                  key={idx}
                  className={`w-[1px] ${
                    isMajor ? 'h-[7px] bg-[#94A3B8]' : 'h-[4px] bg-[#CBD5E1]'
                  }`}
                />
              );
            })}
          </div>

          {/* Horizon Energy Track */}
          <div className="relative h-[8px] w-full bg-[#EEF2F6] rounded-[1.5px]">
            <div
              className={`h-full rounded-l-[1.5px] ${
                clampedSoc >= 99.5 ? 'rounded-r-[1.5px]' : ''
              } ${isOffline ? '' : 'transition-[width] duration-500 ease-out'}`}
              style={{
                width: `${clampedSoc}%`,
                backgroundColor: isOffline ? '#94A3B8' : meta.hex,
              }}
            />

            {/* Precision Active Edge Datum Cursor */}
            {clampedSoc > 0 && clampedSoc < 100 && (
              <span
                aria-hidden="true"
                className={`absolute -top-[3px] -bottom-[3px] w-[1.5px] ${
                  isOffline ? 'bg-[#64748B]' : 'bg-[#0B1220]'
                }`}
                style={{ left: `calc(${clampedSoc}% - 0.75px)` }}
              />
            )}

            {/* Low Battery Threshold Reference Tick */}
            <span
              aria-hidden="true"
              title={`Low battery threshold: ${lowThresholdPct}%`}
              className="absolute top-full h-[6px] w-[1px] bg-[#94A3B8]"
              style={{ left: `${clampedThreshold}%` }}
            />
          </div>

          {/* Scale Numerals */}
          <div className="relative flex items-center justify-between pt-1.5 font-mono text-[10px] text-[#94A3B8] tabular-nums">
            <span>0%</span>
            <span
              className="absolute -translate-x-1/2 text-[9.5px] text-[#64748B]"
              style={{ left: `${clampedThreshold}%` }}
            >
              {lowThresholdPct}% LOW
            </span>
            <span>50%</span>
            <span>100%</span>
          </div>
        </div>
      </div>

      {/* Open Hairline Electrical Telemetry Datum */}
      <div className="border-y border-[#E6EAF0]">
        <div className="grid grid-cols-2 divide-x divide-[#E6EAF0]">
          {/* Terminal Voltage */}
          <div className="py-4 pr-4 sm:pr-8 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="nmc-kicker">Terminal Voltage</span>
              <button
                type="button"
                onClick={() => setShowVoltageNote((v) => !v)}
                aria-expanded={showVoltageNote}
                className="text-[11px] text-[#64748B] hover:text-[#0B1220] underline underline-offset-2 cursor-pointer"
              >
                {showVoltageNote ? 'Hide' : 'Note'}
              </button>
            </div>
            <div className="flex items-baseline gap-1 tabular-nums">
              <span
                className={`text-[28px] sm:text-[32px] font-medium tracking-[-0.03em] leading-none ${
                  isOffline ? 'text-[#94A3B8]' : 'text-[#0B1220]'
                }`}
              >
                {battery.terminalVoltage.toFixed(1)}
              </span>
              <span
                className={`text-[14px] font-normal ${
                  isOffline ? 'text-[#94A3B8]' : 'text-[#64748B]'
                }`}
              >
                V
              </span>
            </div>
            <div className="text-[11.5px] text-[#64748B]">
              {isOffline ? 'Last known reading' : 'Daly BMS · under load'}
            </div>
          </div>

          {/* Pack Current */}
          <div className="py-4 pl-4 sm:pl-8 space-y-1.5">
            <div className="nmc-kicker">Current</div>
            <div className="flex items-baseline gap-1 tabular-nums">
              <span
                className={`text-[28px] sm:text-[32px] font-medium tracking-[-0.03em] leading-none ${currentToneClass}`}
              >
                {currentSign}
                {currentNumberStr}
              </span>
              <span
                className={`text-[14px] font-normal ${
                  isOffline ? 'text-[#94A3B8]' : 'text-[#64748B]'
                }`}
              >
                A
              </span>
            </div>
            <div className="text-[11.5px] text-[#64748B]">
              {explainCurrentDirection(battery.currentAmps, isOffline)}
            </div>
          </div>
        </div>

        {showVoltageNote && (
          <div className="py-3 border-t border-[#E6EAF0] text-[12px] text-[#475569] leading-relaxed">
            Terminal Voltage is measured live at the pack terminals by the Daly BMS.
            During charging and vehicle operation, it differs from resting open-circuit
            voltage.
          </div>
        )}
      </div>

      {/* Provenance Timestamp Line */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[#64748B] tabular-nums -mt-3">
        <span>
          {isOffline ? 'Last seen' : 'Last updated'}{' '}
          <span className="text-[#0B1220] font-medium">
            {formatDateTimeIST(isOffline ? battery.lastSeenIso : battery.lastUpdatedIso)}
          </span>
        </span>
        <span className="font-mono text-[10.5px] text-[#94A3B8]">IST · 24H</span>
      </div>
    </section>
  );
}
