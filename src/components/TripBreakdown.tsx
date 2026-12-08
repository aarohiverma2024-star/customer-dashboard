import { useState } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { FEATURE_FLAGS } from '../config/features';
import { CustomerBattery } from '../types/customer';
import { formatDateTimeIST, formatKm } from '../utils/formatters';

interface TripBreakdownProps {
  battery: CustomerBattery;
  compact?: boolean;
  onOpenFullTrips?: () => void;
}

export function TripBreakdown({
  battery,
  compact = false,
  onOpenFullTrips,
}: TripBreakdownProps) {
  const [methodologyOpen, setMethodologyOpen] = useState(false);
  const { trip } = battery;

  const gnssPct = Math.max(0, Math.min(100, trip.gnssSharePct));
  const estPct = Math.max(0, Math.min(100, trip.estimatedSharePct));

  // ---------------------------------------------------------------------------
  // COMPACT OVERVIEW MODULE
  // ---------------------------------------------------------------------------
  if (compact) {
    return (
      <section aria-label="Last trip summary" className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-[15px] font-medium text-[#0B1220]">Last trip</h2>
          {onOpenFullTrips && (
            <button
              type="button"
              onClick={onOpenFullTrips}
              className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#64748B] hover:text-[#0B1220] transition-colors cursor-pointer"
            >
              <span>Breakdown</span>
              <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
          )}
        </div>

        <div className="rounded-xl bg-[#F5F7FA] p-4 sm:p-5 space-y-4">
          <div className="flex items-baseline justify-between gap-3 tabular-nums">
            <div className="flex items-baseline gap-1.5">
              <span className="text-[36px] font-light tracking-[-0.045em] leading-none text-[#0B1220]">
                {trip.lastTripDistanceKm.toLocaleString('en-IN', {
                  minimumFractionDigits: 1,
                  maximumFractionDigits: 1,
                })}
              </span>
              <span className="text-[14px] text-[#64748B]">km</span>
            </div>

            <span className="text-[12.5px] font-medium text-[#B45309]">
              {estPct.toFixed(0)}% estimated
            </span>
          </div>

          {/* True-to-scale proportional split bar */}
          <div className="space-y-2.5">
            <div className="h-2.5 w-full rounded-[3px] bg-[#E5E9F0] overflow-hidden flex gap-[2px]">
              {gnssPct > 0 && (
                <div
                  className="h-full bg-[#3B82F6]"
                  style={{ width: `${gnssPct}%` }}
                  title={`GPS-derived: ${gnssPct.toFixed(1)}%`}
                />
              )}
              {estPct > 0 && (
                <div
                  className="h-full bg-[#F59E0B]"
                  style={{ width: `${estPct}%` }}
                  title={`Energy-estimated: ${estPct.toFixed(1)}%`}
                />
              )}
            </div>

            <div className="flex items-center justify-between gap-2 text-[12px] tabular-nums">
              <span className="inline-flex items-center gap-1.5 text-[#334155]">
                <span className="w-2 h-2 rounded-full bg-[#3B82F6] shrink-0" />
                <span>
                  GPS <strong>{gnssPct.toFixed(0)}%</strong> ·{' '}
                  {formatKm(trip.gnssDistanceKm)}
                </span>
              </span>

              <span className="inline-flex items-center gap-1.5 text-[#334155]">
                <span className="w-2 h-2 rounded-full bg-[#F59E0B] shrink-0" />
                <span>
                  Est. <strong>{estPct.toFixed(0)}%</strong> ·{' '}
                  {formatKm(trip.estimatedDistanceKm)}
                </span>
              </span>
            </div>
          </div>

          <div className="pt-2.5 border-t border-[#E5E9F0] text-[11.5px] text-[#64748B] tabular-nums">
            Last updated {formatDateTimeIST(battery.lastUpdatedIso)}
          </div>
        </div>
      </section>
    );
  }

  // ---------------------------------------------------------------------------
  // DEDICATED TRIPS SCREEN — PROPORTIONAL ATTRIBUTION & PROGRESSIVE DISCLOSURE
  // ---------------------------------------------------------------------------
  return (
    <section aria-label="Trip and distance attribution" className="space-y-7">
      {/* Header & Macro Distance Figure */}
      <div className="space-y-4">
        <div>
          <h1 className="text-[21px] sm:text-[24px] font-medium text-[#0B1220] tracking-[-0.028em]">
            Last trip distance
          </h1>
          <div className="mt-1 font-mono text-[11.5px] text-[#64748B]">
            {battery.id} · {battery.nickname}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pt-1">
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="text-[64px] sm:text-[82px] font-light leading-[0.86] tracking-[-0.055em] text-[#0B1220]">
              {trip.lastTripDistanceKm.toLocaleString('en-IN', {
                minimumFractionDigits: 1,
                maximumFractionDigits: 1,
              })}
            </span>
            <span className="text-[20px] sm:text-[24px] font-light text-[#64748B]">
              km
            </span>
          </div>

          <p className="text-[13.5px] text-[#475569] max-w-xs leading-relaxed pb-1">
            <span className="font-medium text-[#0B1220] tabular-nums">
              {gnssPct.toFixed(0)}%
            </span>{' '}
            measured directly via satellite GNSS;{' '}
            <span className="font-medium text-[#B45309] tabular-nums">
              {estPct.toFixed(0)}%
            </span>{' '}
            estimated from pack energy during GNSS loss.
          </p>
        </div>
      </div>

      {/* Tactile Proportional Attribution Diagram */}
      <div className="space-y-3">
        <div
          className="h-9 w-full rounded-lg bg-[#EAEFF5] overflow-hidden flex gap-[3px] p-1"
          role="img"
          aria-label={`Trip distance split: ${gnssPct.toFixed(1)} percent GPS-derived and ${estPct.toFixed(1)} percent energy-estimated`}
        >
          {gnssPct > 0 && (
            <div
              className="h-full rounded-[5px] bg-[#3B82F6] flex items-center px-2.5 overflow-hidden"
              style={{ width: `${gnssPct}%` }}
            >
              {gnssPct >= 18 && (
                <span className="font-mono text-[11px] font-medium text-white whitespace-nowrap tabular-nums">
                  GPS {gnssPct.toFixed(0)}%
                </span>
              )}
            </div>
          )}
          {estPct > 0 && (
            <div
              className="h-full rounded-[5px] bg-[#F59E0B] flex items-center justify-end px-2 overflow-hidden"
              style={{ width: `${estPct}%` }}
            >
              {estPct >= 18 && (
                <span className="font-mono text-[11px] font-medium text-white whitespace-nowrap tabular-nums">
                  Est. {estPct.toFixed(0)}%
                </span>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between font-mono text-[10.5px] text-[#94A3B8] tabular-nums px-0.5">
          <span>0.0 km</span>
          <span>{formatKm(trip.lastTripDistanceKm / 2)}</span>
          <span>{formatKm(trip.lastTripDistanceKm)}</span>
        </div>
      </div>

      {/* Dual Source Tonal Well */}
      <div className="rounded-xl bg-[#F5F7FA] overflow-hidden">
        <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#E5E9F0] tabular-nums">
          <div className="p-4 sm:p-6 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-[13px] font-medium text-[#0B1220]">
                <span className="w-2 h-2 rounded-full bg-[#3B82F6]" />
                GPS-derived
              </span>
              <span className="font-mono text-[12px] font-medium text-[#2563EB]">
                {gnssPct.toFixed(1)}%
              </span>
            </div>
            <div className="text-[28px] sm:text-[32px] font-normal tracking-[-0.035em] text-[#0B1220]">
              {formatKm(trip.gnssDistanceKm)}
            </div>
            <p className="text-[12px] text-[#64748B]">
              1 Hz GNSS speed integration with fix-to-fix fallback
            </p>
          </div>

          <div className="p-4 sm:p-6 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-[13px] font-medium text-[#0B1220]">
                <span className="w-2 h-2 rounded-full bg-[#F59E0B]" />
                Energy-estimated
              </span>
              <span className="font-mono text-[12px] font-medium text-[#B45309]">
                {estPct.toFixed(1)}%
              </span>
            </div>
            <div className="text-[28px] sm:text-[32px] font-normal tracking-[-0.035em] text-[#0B1220]">
              {formatKm(trip.estimatedDistanceKm)}
            </div>
            <p className="text-[12px] text-[#64748B]">
              Energy used (Wh) divided by vehicle efficiency factor k
              {trip.calibrationKWhPerKm != null
                ? ` (${trip.calibrationKWhPerKm.toFixed(1)} Wh/km)`
                : ''}
            </p>
          </div>
        </div>

        {/* Lifetime Odometer — strictly gated behind client confirmation */}
        {FEATURE_FLAGS.showLifetimeOdometer && trip.lifetimeOdometerKm != null && (
          <div className="px-4 sm:px-6 py-3.5 border-t border-[#E5E9F0] flex items-center justify-between text-[13px] tabular-nums">
            <span className="text-[#64748B]">Lifetime odometer</span>
            <span className="font-medium text-[#0B1220]">
              {formatKm(trip.lifetimeOdometerKm)}
            </span>
          </div>
        )}
      </div>

      {/* Progressive Disclosure for Odometer Calculation Rules */}
      <div className="rounded-xl border border-[#ECEFF4] overflow-hidden">
        <button
          type="button"
          onClick={() => setMethodologyOpen((v) => !v)}
          aria-expanded={methodologyOpen}
          className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#FAFBFD] transition-colors cursor-pointer"
        >
          <span className="text-[13.5px] font-medium text-[#0B1220]">
            How trip distance is measured
          </span>
          <ChevronDown
            className={`w-4 h-4 text-[#64748B] transition-transform duration-200 ${
              methodologyOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {methodologyOpen && (
          <div className="px-4 sm:px-5 pb-4 pt-1 border-t border-[#ECEFF4] text-[12.5px] text-[#475569] space-y-2.5 leading-relaxed">
            <p>
              On-device GNSS speed is sampled at 1 Hz and integrated over time with a
              stationary speed threshold so parked periods add zero distance. When
              instantaneous GNSS speed is unavailable, fix-to-fix satellite distance is
              used.
            </p>
            <p>
              During GNSS signal loss, distance is estimated from battery energy
              consumed (<span className="font-mono text-[#0B1220]">Wh / k</span>), where{' '}
              <span className="font-mono text-[#0B1220]">k</span> (Wh per km) is
              calibrated per vehicle and recalibrated weekly from trips with valid GNSS.
              GNSS and estimated distances are stored separately for every trip.
            </p>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between text-[11.5px] text-[#64748B] tabular-nums">
        <span>
          Last updated{' '}
          <span className="text-[#334155] font-medium">
            {formatDateTimeIST(battery.lastUpdatedIso)}
          </span>
        </span>
        <span className="font-mono text-[10.5px] text-[#94A3B8]">IST · 24H</span>
      </div>
    </section>
  );
}
