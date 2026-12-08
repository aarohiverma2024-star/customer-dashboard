import { useId, useState } from 'react';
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

function PackHardwareTwin({
  soc,
  lowThresholdPct,
  fillHex,
  isOffline,
}: {
  soc: number;
  lowThresholdPct: number;
  fillHex: string;
  isOffline: boolean;
}) {
  const clipId = useId();
  // Chamber geometry inside SVG (x=14..84, y=16..144 => height 128)
  const chamberTop = 16;
  const chamberHeight = 128;
  const clamped = Math.max(0, Math.min(100, soc));
  const fillHeight = (clamped / 100) * chamberHeight;
  const fillY = chamberTop + (chamberHeight - fillHeight);

  const lowClamp = Math.max(5, Math.min(95, lowThresholdPct));
  const lowY = chamberTop + chamberHeight * (1 - lowClamp / 100);

  return (
    <svg
      viewBox="0 0 122 156"
      fill="none"
      className="w-[104px] sm:w-[126px] h-auto shrink-0 select-none"
      role="img"
      aria-label={`16S battery pack module at ${Math.round(clamped)} percent charge`}
    >
      <defs>
        <clipPath id={clipId}>
          <rect x="14" y="16" width="70" height="128" rx="6" />
        </clipPath>
      </defs>

      {/* Top Terminal Lugs (+ and -) */}
      <rect
        x="26"
        y="6"
        width="14"
        height="7"
        rx="1.5"
        fill={isOffline ? '#94A3B8' : '#0B1220'}
      />
      <rect x="58" y="6" width="14" height="7" rx="1.5" fill="#CBD5E1" />

      {/* Outer Anodized Module Enclosure */}
      <rect
        x="10"
        y="12"
        width="78"
        height="136"
        rx="9"
        fill="#F5F7FA"
        stroke="#D5DCE6"
        strokeWidth="1.25"
      />

      {/* Recessed Cell Chamber */}
      <g clipPath={`url(#${clipId})`}>
        <rect x="14" y="16" width="70" height="128" fill="#EAEFF5" />

        {/* Dynamic SOC Fill Level */}
        <rect
          x="14"
          y={fillY}
          width="70"
          height={fillHeight}
          fill={isOffline ? '#94A3B8' : fillHex}
          fillOpacity={isOffline ? 0.65 : 0.9}
          style={{
            transition: isOffline ? 'none' : 'y 500ms ease-out, height 500ms ease-out',
          }}
        />

        {/* Center Bus Divider (2P / Dual Bank visual cue) */}
        <line
          x1="49"
          y1="16"
          x2="49"
          y2="144"
          stroke="rgba(255,255,255,0.38)"
          strokeWidth="1"
        />

        {/* 16S Series Cell Laminations */}
        {Array.from({ length: 15 }).map((_, i) => {
          const y = chamberTop + ((i + 1) * chamberHeight) / 16;
          const overFill = y >= fillY;
          return (
            <line
              key={i}
              x1="14"
              y1={y}
              x2="84"
              y2={y}
              stroke={
                overFill ? 'rgba(255,255,255,0.34)' : 'rgba(15,23,42,0.06)'
              }
              strokeWidth="0.9"
            />
          );
        })}
      </g>

      {/* Low-Charge Datum Line Across Module Flank */}
      <line
        x1="84"
        y1={lowY}
        x2="94"
        y2={lowY}
        stroke="#94A3B8"
        strokeWidth="1"
        strokeDasharray="2 1.5"
      />

      {/* Scale Callouts on Right Flank */}
      <text
        x="96"
        y="21"
        fill="#94A3B8"
        fontSize="8"
        fontFamily="var(--font-mono)"
      >
        100
      </text>
      <text
        x="96"
        y="83"
        fill="#94A3B8"
        fontSize="8"
        fontFamily="var(--font-mono)"
      >
        50
      </text>
      <text
        x="96"
        y={lowY + 2.5}
        fill="#64748B"
        fontSize="8"
        fontFamily="var(--font-mono)"
      >
        {lowClamp}%
      </text>
    </svg>
  );
}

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
    : 'text-[#0B1220]';

  return (
    <section aria-label="Battery pack condition" className="space-y-6">
      {/* Top Pack Identity & Status Row */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-[21px] sm:text-[24px] font-medium text-[#0B1220] tracking-[-0.028em] leading-tight truncate">
            {battery.nickname}
          </h1>
          <div className="mt-1 flex items-center gap-2 font-mono text-[11.5px] text-[#64748B]">
            <span className="text-[#334155]">{battery.id}</span>
            <span className="text-[#CBD5E1]">·</span>
            <span>60V 16S</span>
            <span className="text-[#CBD5E1]">·</span>
            <span>{battery.capacityAh}Ah</span>
          </div>
        </div>

        <div className="text-right shrink-0 pt-0.5">
          <StatusIndicator status={effectiveStatus} />
          {isOffline && (
            <div className="text-[11px] text-[#94A3B8] mt-0.5 tabular-nums">
              Seen {formatRelativeAge(battery.lastSeenIso, referenceNowMs)}
            </div>
          )}
        </div>
      </div>

      {/* Asymmetric Physical-Digital SOC Stage */}
      <div className="flex items-center justify-between gap-4 sm:gap-10 py-1">
        <div className="space-y-3 min-w-0">
          <div className="flex items-start gap-1">
            <span
              className={`text-[74px] sm:text-[92px] font-light leading-[0.86] tracking-[-0.055em] tabular-nums transition-colors duration-300 ${
                isOffline ? 'text-[#94A3B8]' : 'text-[#0B1220]'
              }`}
            >
              {Math.round(clampedSoc)}
            </span>
            <span
              className={`text-[22px] sm:text-[26px] font-light leading-none pt-1.5 tabular-nums ${
                isOffline ? 'text-[#94A3B8]' : 'text-[#64748B]'
              }`}
            >
              %
            </span>
          </div>

          <div className="space-y-1 max-w-[260px] sm:max-w-sm">
            <p
              className={`text-[14px] sm:text-[15px] leading-snug ${
                isOffline ? 'text-[#64748B]' : 'text-[#111827]'
              }`}
            >
              {meta.plainSummary}
            </p>
            <p className="text-[11.5px] text-[#94A3B8] leading-relaxed">
              Coulomb-counted via Daly BMS, recalibrated at rest
            </p>
          </div>

          <div className="text-[11.5px] text-[#64748B] tabular-nums pt-0.5">
            {isOffline ? 'Last seen ' : 'Last updated '}
            <span className="text-[#334155] font-medium">
              {formatDateTimeIST(
                isOffline ? battery.lastSeenIso : battery.lastUpdatedIso
              )}
            </span>
          </div>
        </div>

        <PackHardwareTwin
          soc={clampedSoc}
          lowThresholdPct={lowThresholdPct}
          fillHex={meta.hex}
          isOffline={isOffline}
        />
      </div>

      {/* Recessed Tonal Electrical Telemetry Well */}
      <div className="rounded-xl bg-[#F5F7FA] overflow-hidden">
        <div className="grid grid-cols-2 divide-x divide-[#E5E9F0]">
          {/* Terminal Voltage */}
          <div className="p-4 sm:px-6 sm:py-5 space-y-1.5">
            <div className="text-[12.5px] text-[#64748B]">Terminal Voltage</div>
            <div className="flex items-baseline gap-1 tabular-nums">
              <span
                className={`text-[28px] sm:text-[34px] font-normal tracking-[-0.036em] leading-none ${
                  isOffline ? 'text-[#94A3B8]' : 'text-[#0B1220]'
                }`}
              >
                {battery.terminalVoltage.toFixed(1)}
              </span>
              <span
                className={`text-[14px] ${
                  isOffline ? 'text-[#94A3B8]' : 'text-[#64748B]'
                }`}
              >
                V
              </span>
            </div>
            <div className="text-[11.5px] text-[#64748B] flex items-center gap-1.5 flex-wrap">
              <span>{isOffline ? 'Last known reading' : 'Daly BMS under load'}</span>
              <button
                type="button"
                onClick={() => setShowVoltageInfo((v) => !v)}
                aria-expanded={showVoltageInfo}
                className="text-[#0B1220] underline underline-offset-2 cursor-pointer"
              >
                {showVoltageInfo ? 'Hide' : 'Why?'}
              </button>
            </div>
          </div>

          {/* Current */}
          <div className="p-4 sm:px-6 sm:py-5 space-y-1.5">
            <div className="text-[12.5px] text-[#64748B]">Current</div>
            <div className="flex items-baseline gap-1 tabular-nums">
              <span
                className={`text-[28px] sm:text-[34px] font-normal tracking-[-0.036em] leading-none ${currentColor}`}
              >
                {currentSign}
                {currentNum}
              </span>
              <span
                className={`text-[14px] ${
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

        {showVoltageInfo && (
          <div className="px-4 sm:px-6 py-3 border-t border-[#E5E9F0] text-[12px] text-[#475569] leading-relaxed">
            Terminal Voltage is measured live across the pack terminals by the Daly BMS.
            During charging or driving it differs from resting open-circuit voltage.
          </div>
        )}
      </div>
    </section>
  );
}
