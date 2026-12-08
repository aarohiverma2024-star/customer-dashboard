import { useState } from 'react';
import { HelpCircle, Info } from 'lucide-react';
import { BatteryStatus, CustomerBattery } from '../types/customer';
import {
  explainCurrentDirection,
  formatCurrent,
  formatDateTimeIST,
  formatRelativeAge,
  formatVoltage,
  STATUS_APPEARANCE,
} from '../utils/formatters';
import { StatusIndicator } from './StatusIndicator';

interface BatteryInstrumentProps {
  battery: CustomerBattery;
  effectiveStatus: BatteryStatus;
  lowThresholdPct: number;
  referenceNowMs: number;
}

const CELL_COUNT = 16; // 16S 21700 NMC architecture

export function BatteryInstrument({
  battery,
  effectiveStatus,
  lowThresholdPct,
  referenceNowMs,
}: BatteryInstrumentProps) {
  const [showVoltageHelp, setShowVoltageHelp] = useState(false);

  const isOffline = effectiveStatus === 'offline';
  const meta = STATUS_APPEARANCE[effectiveStatus];
  const clampedSoc = Math.max(0, Math.min(100, battery.soc));
  const filledCells = Math.round((clampedSoc / 100) * CELL_COUNT);

  const currentColorClass = isOffline
    ? 'text-slate-400'
    : battery.currentAmps > 0.2
    ? 'text-[#059669]'
    : battery.currentAmps < -0.2
    ? 'text-[#2563EB]'
    : 'text-[#111827]';

  return (
    <section
      aria-label="Battery pack condition"
      className="nmc-surface rounded-2xl overflow-hidden"
    >
      {/* Pack Identity & Status Strip */}
      <div className="px-5 pt-5 pb-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-[12px] font-semibold tracking-tight text-[#0B1220] bg-[#F1F5F9] px-2 py-0.5 rounded">
              {battery.id}
            </span>
            <span className="text-[11.5px] font-medium text-[#64748B] tabular-nums">
              60V 16S · {battery.capacityAh}Ah
            </span>
          </div>
          <h2 className="mt-1.5 text-[18px] sm:text-[20px] font-semibold text-[#111827] truncate">
            {battery.nickname}
          </h2>
        </div>

        <StatusIndicator status={effectiveStatus} />
      </div>

      {/* Signature SOC Instrument */}
      <div className="px-5 pb-5 space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div className="flex items-baseline gap-1.5">
            <span
              className={`text-[48px] sm:text-[54px] font-semibold leading-none tracking-[-0.035em] tabular-nums transition-colors duration-300 ${
                isOffline ? 'text-slate-400' : 'text-[#0B1220]'
              }`}
            >
              {Math.round(clampedSoc)}
            </span>
            <span
              className={`text-[20px] font-medium tabular-nums ${
                isOffline ? 'text-slate-400' : 'text-[#64748B]'
              }`}
            >
              %
            </span>
          </div>

          <div className="text-right max-w-[195px]">
            <div
              className={`text-[12.5px] font-medium leading-snug ${
                isOffline ? 'text-slate-500' : 'text-[#111827]'
              }`}
            >
              {meta.plainSummary}
            </div>
            {isOffline && (
              <div className="text-[11px] font-medium text-slate-500 mt-0.5 tabular-nums">
                Last seen {formatRelativeAge(battery.lastSeenIso, referenceNowMs)}
              </div>
            )}
          </div>
        </div>

        {/* 16S Architectural Cell Array Bar + Continuous Calibration Rail */}
        <div className="space-y-1.5" role="img" aria-label={`Battery state of charge ${Math.round(clampedSoc)} percent`}>
          <div className="grid grid-cols-16 gap-1 h-7">
            {Array.from({ length: CELL_COUNT }).map((_, index) => {
              const isFilled = index < filledCells;
              const isPartialEdge =
                index === filledCells - 1 &&
                clampedSoc > 0 &&
                clampedSoc < 100 &&
                effectiveStatus === 'charging';

              return (
                <div
                  key={index}
                  className={`rounded-[3px] transition-colors duration-300 ${
                    isPartialEdge ? 'opacity-85' : ''
                  }`}
                  style={{
                    backgroundColor: isFilled
                      ? isOffline
                        ? '#94A3B8'
                        : meta.hex
                      : '#E8EDF3',
                  }}
                />
              );
            })}
          </div>

          {/* Precision calibration scale rail with low-threshold tick */}
          <div className="relative h-1.5 w-full rounded-full bg-[#EEF2F6] overflow-visible">
            <div
              className={`h-full rounded-full ${
                isOffline ? '' : 'transition-[width] duration-500 ease-out'
              }`}
              style={{
                width: `${clampedSoc}%`,
                backgroundColor: isOffline ? '#64748B' : meta.hex,
              }}
            />
            <span
              aria-hidden="true"
              title={`Low battery threshold: ${lowThresholdPct}%`}
              className="absolute -top-0.5 w-[1.5px] h-2.5 bg-[#94A3B8]/80 rounded-full"
              style={{ left: `${Math.max(5, Math.min(95, lowThresholdPct))}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[10.5px] text-[#94A3B8] tabular-nums">
            <span>0%</span>
            <span>Low {lowThresholdPct}% · Coulomb-counted</span>
            <span>100%</span>
          </div>
        </div>
      </div>

      {/* Unified Electrical Telemetry Strip — Terminal Voltage & Current */}
      <div className="border-t border-[#E4E9F0] grid grid-cols-2 divide-x divide-[#E4E9F0] bg-[#FAFBFD]">
        <div className="px-5 py-4 space-y-1">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[11.5px] font-medium text-[#64748B]">
              Terminal Voltage
            </span>
            <button
              type="button"
              onClick={() => setShowVoltageHelp((prev) => !prev)}
              aria-expanded={showVoltageHelp}
              aria-label="Explain Terminal Voltage"
              className="p-1 -m-1 rounded text-[#94A3B8] hover:text-[#111827] cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5" />
            </button>
          </div>
          <div
            className={`text-[22px] sm:text-[24px] font-semibold tracking-tight tabular-nums ${
              isOffline ? 'text-slate-400' : 'text-[#111827]'
            }`}
          >
            {formatVoltage(battery.terminalVoltage)}
          </div>
          <div className="text-[11px] text-[#64748B] truncate">
            {isOffline ? 'Last known reading' : 'Pack terminal under load'}
          </div>
        </div>

        <div className="px-5 py-4 space-y-1">
          <div className="text-[11.5px] font-medium text-[#64748B]">Current</div>
          <div
            className={`text-[22px] sm:text-[24px] font-semibold tracking-tight tabular-nums ${currentColorClass}`}
          >
            {formatCurrent(battery.currentAmps)}
          </div>
          <div className="text-[11px] text-[#64748B] truncate">
            {explainCurrentDirection(battery.currentAmps, isOffline)}
          </div>
        </div>
      </div>

      {/* Expandable Plain-Language Explanation for Terminal Voltage */}
      {showVoltageHelp && (
        <div className="px-5 py-3 border-t border-[#E4E9F0] bg-[#F1F5F9]/70 text-[12px] text-[#475569] flex items-start gap-2">
          <Info className="w-4 h-4 text-[#3B82F6] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Terminal Voltage</strong> is measured live at the pack terminals by the
            Daly BMS. It rises slightly while charging and dips while driving, so it differs
            from the pack&apos;s resting voltage.
          </p>
        </div>
      )}

      {/* Footer Timestamp */}
      <div className="px-5 py-2.5 border-t border-[#E4E9F0] bg-white flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#64748B] tabular-nums">
        <span>
          {isOffline ? 'Last seen' : 'Last updated'}{' '}
          <strong className="font-medium text-[#111827]">
            {formatDateTimeIST(isOffline ? battery.lastSeenIso : battery.lastUpdatedIso)}
          </strong>
        </span>
        <span>{formatRelativeAge(battery.lastUpdatedIso, referenceNowMs)}</span>
      </div>
    </section>
  );
}
