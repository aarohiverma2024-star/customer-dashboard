import { ArrowUpRight } from 'lucide-react';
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
  const { trip } = battery;

  const gnssPct = Math.max(0, Math.min(100, trip.gnssSharePct));
  const estPct = Math.max(0, Math.min(100, trip.estimatedSharePct));

  if (compact) {
    return (
      <section aria-label="Last trip summary" className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div className="space-y-1">
            <div className="nmc-kicker">Last trip</div>
            <div className="text-[15px] font-medium text-[#0B1220]">
              Distance &amp; source split
            </div>
          </div>

          {onOpenFullTrips && (
            <button
              type="button"
              onClick={onOpenFullTrips}
              className="inline-flex items-center gap-1 text-[12px] font-medium text-[#0B1220] hover:text-[#3B82F6] transition-colors cursor-pointer"
            >
              <span>Trip breakdown</span>
              <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
          )}
        </div>

        {/* Hero Distance & Estimated Share */}
        <div className="pt-1 flex items-baseline justify-between gap-4 tabular-nums">
          <div className="flex items-baseline gap-1.5">
            <span className="text-[36px] font-medium tracking-[-0.036em] leading-none text-[#0B1220]">
              {trip.lastTripDistanceKm.toLocaleString('en-IN', {
                minimumFractionDigits: 1,
                maximumFractionDigits: 1,
              })}
            </span>
            <span className="text-[14px] text-[#64748B]">km</span>
          </div>

          <div className="text-right">
            <span className="nmc-kicker block">Estimated share</span>
            <span className="text-[17px] font-medium text-[#B45309]">
              {estPct.toFixed(0)}%
            </span>
          </div>
        </div>

        {/* Precision Segmented Attribution Bar */}
        <div className="space-y-3">
          <div className="h-[6px] w-full bg-[#EEF2F6] rounded-[1.5px] overflow-hidden flex gap-[2px]">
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

          <div className="border-y border-[#E6EAF0] divide-y divide-[#E6EAF0] text-[12.5px] tabular-nums">
            <div className="py-2.5 flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 text-[#475569]">
                <span className="w-[6px] h-[6px] rounded-full bg-[#3B82F6] shrink-0" />
                <span>GPS-derived</span>
              </span>
              <span className="text-[#0B1220] font-medium">
                {gnssPct.toFixed(0)}%
                <span className="text-[#CBD5E1] mx-1.5">/</span>
                <span className="text-[#64748B] font-normal">
                  {formatKm(trip.gnssDistanceKm)}
                </span>
              </span>
            </div>

            <div className="py-2.5 flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 text-[#475569]">
                <span className="w-[6px] h-[6px] rounded-full bg-[#F59E0B] shrink-0" />
                <span>Energy-estimated</span>
              </span>
              <span className="text-[#0B1220] font-medium">
                {estPct.toFixed(0)}%
                <span className="text-[#CBD5E1] mx-1.5">/</span>
                <span className="text-[#64748B] font-normal">
                  {formatKm(trip.estimatedDistanceKm)}
                </span>
              </span>
            </div>
          </div>
        </div>

        <div className="text-[11.5px] text-[#64748B] tabular-nums">
          Last updated{' '}
          <span className="text-[#0B1220] font-medium">
            {formatDateTimeIST(battery.lastUpdatedIso)}
          </span>
        </div>
      </section>
    );
  }

  // Full Editorial Trip & Distance View
  return (
    <section aria-label="Trip and odometer details" className="space-y-8">
      {/* Header & Hero Distance Figure */}
      <div className="space-y-5">
        <div className="space-y-1">
          <div className="nmc-kicker">Trip &amp; Distance Telemetry</div>
          <h1 className="text-[22px] sm:text-[24px] font-medium text-[#0B1220] tracking-[-0.025em]">
            Last recorded trip
          </h1>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-1 tabular-nums">
          <div className="flex items-baseline gap-2">
            <span className="text-[54px] sm:text-[68px] font-medium leading-[0.9] tracking-[-0.045em] text-[#0B1220]">
              {trip.lastTripDistanceKm.toLocaleString('en-IN', {
                minimumFractionDigits: 1,
                maximumFractionDigits: 1,
              })}
            </span>
            <span className="text-[20px] text-[#64748B]">km</span>
          </div>

          <div className="sm:text-right space-y-0.5">
            <div className="nmc-kicker">Estimated share of last trip</div>
            <div className="text-[24px] font-medium tracking-[-0.025em] text-[#B45309]">
              {estPct.toFixed(1)}%
            </div>
          </div>
        </div>
      </div>

      {/* Attribution Scale & Source Ledger */}
      <div className="space-y-4">
        <div className="h-[8px] w-full bg-[#EEF2F6] rounded-[1.5px] overflow-hidden flex gap-[2px]">
          {gnssPct > 0 && (
            <div
              className="h-full bg-[#3B82F6]"
              style={{ width: `${gnssPct}%` }}
            />
          )}
          {estPct > 0 && (
            <div
              className="h-full bg-[#F59E0B]"
              style={{ width: `${estPct}%` }}
            />
          )}
        </div>

        <div className="border-y border-[#E6EAF0] grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#E6EAF0] tabular-nums">
          <div className="py-4 sm:pr-8 space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="w-[7px] h-[7px] rounded-full bg-[#3B82F6]" />
              <span className="nmc-kicker text-[#0B1220]">GPS-Derived Distance</span>
            </div>
            <div className="flex items-baseline justify-between gap-3 pt-0.5">
              <span className="text-[26px] font-medium tracking-[-0.03em] text-[#0B1220]">
                {gnssPct.toFixed(1)}%
              </span>
              <span className="text-[15px] text-[#475569]">
                {formatKm(trip.gnssDistanceKm)}
              </span>
            </div>
            <p className="text-[12px] text-[#64748B]">
              1 Hz GNSS speed integration &amp; fix-to-fix fallback
            </p>
          </div>

          <div className="py-4 sm:pl-8 space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="w-[7px] h-[7px] rounded-full bg-[#F59E0B]" />
              <span className="nmc-kicker text-[#0B1220]">
                Energy-Estimated Distance
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-3 pt-0.5">
              <span className="text-[26px] font-medium tracking-[-0.03em] text-[#B45309]">
                {estPct.toFixed(1)}%
              </span>
              <span className="text-[15px] text-[#475569]">
                {formatKm(trip.estimatedDistanceKm)}
              </span>
            </div>
            <p className="text-[12px] text-[#64748B]">
              Energy consumed divided by calibrated vehicle factor k
              {trip.calibrationKWhPerKm != null
                ? ` (${trip.calibrationKWhPerKm.toFixed(1)} Wh/km)`
                : ''}
            </p>
          </div>
        </div>

        {/* Lifetime Odometer — strictly gated behind client confirmation flag */}
        {FEATURE_FLAGS.showLifetimeOdometer && trip.lifetimeOdometerKm != null && (
          <div className="py-3.5 border-b border-[#E6EAF0] flex items-center justify-between text-[13.5px] tabular-nums">
            <span className="text-[#64748B]">Lifetime odometer</span>
            <span className="font-medium text-[#0B1220]">
              {formatKm(trip.lifetimeOdometerKm)}
            </span>
          </div>
        )}
      </div>

      {/* Editorial Distance Methodology Specification */}
      <div className="space-y-4 pt-2">
        <div className="nmc-kicker">Measurement Architecture</div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-5 border-t border-[#E6EAF0] pt-5">
          <div className="space-y-1">
            <div className="font-mono text-[11px] text-[#0B1220] font-medium">
              01 · 1 Hz GNSS Integration
            </div>
            <p className="text-[12.5px] text-[#64748B] leading-relaxed">
              On-device GNSS speed is sampled at 1 Hz with a stationary threshold so
              parked intervals accumulate zero distance.
            </p>
          </div>

          <div className="space-y-1">
            <div className="font-mono text-[11px] text-[#0B1220] font-medium">
              02 · Fix-to-Fix Fallback
            </div>
            <p className="text-[12.5px] text-[#64748B] leading-relaxed">
              When instantaneous GNSS speed is unavailable, distance falls back to
              validated point-to-point satellite fixes.
            </p>
          </div>

          <div className="space-y-1">
            <div className="font-mono text-[11px] text-[#0B1220] font-medium">
              03 · Energy Estimation (Wh / k)
            </div>
            <p className="text-[12.5px] text-[#64748B] leading-relaxed">
              If GNSS signal is lost, distance is estimated from pack Wh consumed
              divided by the vehicle&apos;s efficiency constant k.
            </p>
          </div>

          <div className="space-y-1">
            <div className="font-mono text-[11px] text-[#0B1220] font-medium">
              04 · Weekly Calibration &amp; Split Storage
            </div>
            <p className="text-[12.5px] text-[#64748B] leading-relaxed">
              Factor k (Wh/km) is recalibrated weekly from trips with valid GNSS, and
              each trip stores GNSS and estimated distance separately.
            </p>
          </div>
        </div>
      </div>

      <div className="pt-2 border-t border-[#E6EAF0] flex items-center justify-between text-[11.5px] text-[#64748B] tabular-nums">
        <span>
          Last updated{' '}
          <span className="text-[#0B1220] font-medium">
            {formatDateTimeIST(battery.lastUpdatedIso)}
          </span>
        </span>
        <span className="font-mono text-[10.5px] text-[#94A3B8]">IST · 24H</span>
      </div>
    </section>
  );
}
