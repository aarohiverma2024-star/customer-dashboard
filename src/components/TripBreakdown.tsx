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
  const [detailsOpen, setDetailsOpen] = useState(false);
  const { trip } = battery;

  const gnssPct = Math.max(0, Math.min(100, trip.gnssSharePct));
  const estPct = Math.max(0, Math.min(100, trip.estimatedSharePct));

  // ---------------------------------------------------------------------------
  // OVERVIEW COMPACT PANEL
  // ---------------------------------------------------------------------------
  if (compact) {
    return (
      <section
        aria-label="Last trip summary"
        className="bg-white border border-[#E6EAF0] rounded-[12px] overflow-hidden"
      >
        <div className="px-5 py-3.5 border-b border-[#E6EAF0] flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-[15px] font-semibold text-[#101B2D]">
              Last trip
            </h2>
            <p className="text-[12px] text-[#536278] mt-0.5">
              GPS and estimated distance split
            </p>
          </div>

          {onOpenFullTrips && (
            <button
              type="button"
              onClick={onOpenFullTrips}
              className="inline-flex items-center gap-1 text-[12px] font-medium text-[#356AE6] hover:text-[#2857C8] shrink-0 transition-colors cursor-pointer"
            >
              <span>Trip details</span>
              <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.8} />
            </button>
          )}
        </div>

        <div className="p-5 space-y-5">
          <div className="flex items-baseline justify-between gap-3 tabular-nums">
            <div className="flex items-baseline gap-1.5">
              <span className="font-display text-[36px] font-semibold tracking-[-0.035em] leading-none text-[#101B2D]">
                {trip.lastTripDistanceKm.toLocaleString('en-IN', {
                  minimumFractionDigits: 1,
                  maximumFractionDigits: 1,
                })}
              </span>
              <span className="font-mono text-[13.5px] text-[#536278]">km</span>
            </div>

            <div className="text-right">
              <div className="text-[11.5px] text-[#536278]">Estimated share</div>
              <div className="font-display text-[17px] font-semibold text-[#B45309]">
                {estPct.toFixed(0)}%
              </div>
            </div>
          </div>

          {/* True-scale proportional bar + clear source rows */}
          <div className="space-y-3">
            <div className="h-2.5 w-full rounded-[3px] bg-[#E8EDF4] overflow-hidden flex gap-[2px]">
              {gnssPct > 0 && (
                <div
                  className="h-full bg-[#356AE6]"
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

            <div className="divide-y divide-[#EEF2F6] text-[12.5px] tabular-nums">
              <div className="py-2 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-[#536278]">
                  <span className="w-2 h-2 rounded-full bg-[#356AE6] shrink-0" />
                  GPS-derived
                </span>
                <span className="font-mono text-[12px] text-[#101B2D] font-medium">
                  {formatKm(trip.gnssDistanceKm)} ({gnssPct.toFixed(0)}%)
                </span>
              </div>

              <div className="pt-2 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-[#536278]">
                  <span className="w-2 h-2 rounded-full bg-[#F59E0B] shrink-0" />
                  Energy-estimated
                </span>
                <span className="font-mono text-[12px] text-[#101B2D] font-medium">
                  {formatKm(trip.estimatedDistanceKm)} ({estPct.toFixed(0)}%)
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="px-5 py-2.5 border-t border-[#E6EAF0] bg-white font-mono text-[11px] text-[#536278] tabular-nums">
          Last updated:{' '}
          <span className="font-medium text-[#101B2D]">
            {formatDateTimeIST(battery.lastUpdatedIso)}
          </span>
        </div>
      </section>
    );
  }

  // ---------------------------------------------------------------------------
  // DEDICATED TRIPS SCREEN — CUSTOMER-FRIENDLY DISTANCE & SOURCE SPLIT
  // ---------------------------------------------------------------------------
  return (
    <div className="space-y-4">
      <section
        aria-label="Last trip details"
        className="bg-white border border-[#E6EAF0] rounded-[12px] overflow-hidden"
      >
        {/* Header with Pack & Recorded Timestamp */}
        <div className="px-5 pt-5 pb-4 sm:px-7 sm:pt-6 border-b border-[#EEF2F6] flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-[20px] sm:text-[23px] font-semibold text-[#101B2D] tracking-[-0.025em]">
              Last trip
            </h1>
            <div className="mt-1 font-mono text-[11.5px] text-[#536278]">
              {battery.id} · {battery.nickname}
            </div>
          </div>

          <div className="sm:text-right font-mono text-[11.5px] text-[#536278] tabular-nums">
            <div className="text-[11px] text-[#8492A6] font-sans">Recorded</div>
            <div className="text-[#101B2D] font-medium">
              {formatDateTimeIST(battery.lastUpdatedIso)}
            </div>
          </div>
        </div>

        {/* Hero Trip Distance & Proportional Bar */}
        <div className="px-5 py-6 sm:px-7 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex items-baseline gap-2 tabular-nums">
              <span className="font-display text-[56px] sm:text-[72px] font-semibold leading-[0.88] tracking-[-0.045em] text-[#101B2D]">
                {trip.lastTripDistanceKm.toLocaleString('en-IN', {
                  minimumFractionDigits: 1,
                  maximumFractionDigits: 1,
                })}
              </span>
              <span className="font-mono text-[18px] sm:text-[20px] text-[#536278]">
                km
              </span>
            </div>

            <div className="sm:text-right space-y-0.5">
              <div className="text-[12px] text-[#536278]">
                Estimated share of last trip
              </div>
              <div className="font-display text-[24px] font-semibold text-[#B45309] tabular-nums">
                {estPct.toFixed(1)}%
              </div>
            </div>
          </div>

          {/* True-scale proportional split bar */}
          <div className="space-y-2">
            <div
              className="h-7 w-full rounded-[6px] bg-[#E8EDF4] overflow-hidden flex gap-[2px] p-[3px]"
              role="img"
              aria-label={`Trip split: ${gnssPct.toFixed(1)} percent GPS-derived and ${estPct.toFixed(1)} percent energy-estimated`}
            >
              {gnssPct > 0 && (
                <div
                  className="h-full rounded-[4px] bg-[#356AE6] flex items-center px-2.5 overflow-hidden"
                  style={{ width: `${gnssPct}%` }}
                >
                  {gnssPct >= 20 && (
                    <span className="font-mono text-[10.5px] font-medium text-white whitespace-nowrap tabular-nums">
                      GPS {gnssPct.toFixed(0)}%
                    </span>
                  )}
                </div>
              )}
              {estPct > 0 && (
                <div
                  className="h-full rounded-[4px] bg-[#F59E0B] flex items-center justify-end px-2 overflow-hidden"
                  style={{ width: `${estPct}%` }}
                >
                  {estPct >= 20 && (
                    <span className="font-mono text-[10.5px] font-medium text-white whitespace-nowrap tabular-nums">
                      Est. {estPct.toFixed(0)}%
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between font-mono text-[10.5px] text-[#8492A6] tabular-nums">
              <span>0.0 km</span>
              <span>{formatKm(trip.lastTripDistanceKm)} total</span>
            </div>
          </div>
        </div>

        {/* Separate GPS vs Energy-Estimated Attribution Columns */}
        <div className="border-t border-[#E6EAF0] bg-[#FAFBFD] grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#E6EAF0] tabular-nums">
          <div className="px-5 py-4 sm:px-7 sm:py-5 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-[13px] font-medium text-[#101B2D]">
                <span className="w-2 h-2 rounded-full bg-[#356AE6]" />
                GPS-derived distance
              </span>
              <span className="font-mono text-[12px] font-medium text-[#2857C8]">
                {gnssPct.toFixed(1)}%
              </span>
            </div>
            <div className="font-display text-[26px] sm:text-[30px] font-semibold tracking-[-0.03em] text-[#101B2D]">
              {formatKm(trip.gnssDistanceKm)}
            </div>
            <p className="text-[12px] text-[#536278] leading-relaxed">
              Measured directly from satellite GPS while the vehicle was moving.
            </p>
          </div>

          <div className="px-5 py-4 sm:px-7 sm:py-5 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-[13px] font-medium text-[#101B2D]">
                <span className="w-2 h-2 rounded-full bg-[#F59E0B]" />
                Energy-estimated distance
              </span>
              <span className="font-mono text-[12px] font-medium text-[#B45309]">
                {estPct.toFixed(1)}%
              </span>
            </div>
            <div className="font-display text-[26px] sm:text-[30px] font-semibold tracking-[-0.03em] text-[#101B2D]">
              {formatKm(trip.estimatedDistanceKm)}
            </div>
            <p className="text-[12px] text-[#536278] leading-relaxed">
              Estimated from battery energy used while satellite GPS signal was
              unavailable.
            </p>
          </div>
        </div>

        {/* Lifetime Odometer — strictly gated behind client confirmation */}
        {FEATURE_FLAGS.showLifetimeOdometer && trip.lifetimeOdometerKm != null && (
          <div className="px-5 sm:px-7 py-3.5 border-t border-[#E6EAF0] bg-white flex items-center justify-between text-[13px] tabular-nums">
            <span className="text-[#536278]">Lifetime odometer</span>
            <span className="font-mono font-medium text-[#101B2D]">
              {formatKm(trip.lifetimeOdometerKm)}
            </span>
          </div>
        )}

        <div className="px-5 sm:px-7 py-2.5 border-t border-[#E6EAF0] bg-white font-mono text-[11px] text-[#536278] tabular-nums">
          Last updated:{' '}
          <span className="font-medium text-[#101B2D]">
            {formatDateTimeIST(battery.lastUpdatedIso)}
          </span>
        </div>
      </section>

      {/* Optional Progressive Disclosure for Technical Odometer Rules */}
      <div className="bg-white border border-[#E6EAF0] rounded-[12px] overflow-hidden">
        <button
          type="button"
          onClick={() => setDetailsOpen((v) => !v)}
          aria-expanded={detailsOpen}
          className="w-full px-5 sm:px-7 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#FAFBFD] transition-colors cursor-pointer"
        >
          <span className="text-[13px] font-medium text-[#101B2D]">
            How trip distance is calculated
          </span>
          <ChevronDown
            className={`w-4 h-4 text-[#536278] transition-transform duration-200 ${
              detailsOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {detailsOpen && (
          <div className="px-5 sm:px-7 pb-4 pt-2 border-t border-[#EEF2F6] text-[12.5px] text-[#536278] space-y-2 leading-relaxed">
            <p>
              Distance is calculated on the device by integrating GNSS speed at 1 Hz,
              with a stationary threshold so parked time never adds distance. If GNSS
              speed is temporarily unavailable, point-to-point GNSS fixes are used.
            </p>
            <p>
              When GNSS signal is lost, distance is estimated from battery energy used
              divided by a vehicle-specific efficiency constant (Wh/km) that is
              recalibrated weekly from valid GNSS trips. GPS-derived and
              energy-estimated distances are stored separately.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
