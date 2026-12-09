import { useState } from 'react';
import { ArrowUpRight, ChevronDown, Route } from 'lucide-react';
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
  const [rulesOpen, setRulesOpen] = useState(false);
  const { trip } = battery;

  const gnssPct = Math.max(0, Math.min(100, trip.gnssSharePct));
  const estPct = Math.max(0, Math.min(100, trip.estimatedSharePct));

  // Optical flex weights so both pills stay readable while preserving visual proportion
  const gnssFlex = Math.max(22, gnssPct);
  const estFlex = estPct > 0 ? Math.max(24, estPct) : 0;

  // ---------------------------------------------------------------------------
  // HOME OVERVIEW COMPACT TRIP VESSEL
  // ---------------------------------------------------------------------------
  if (compact) {
    return (
      <section
        aria-label="Last trip summary"
        className="nmc-vessel-light rounded-[28px] p-5 space-y-4"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-[19px] font-normal text-[#090909]">
            Last trip
          </h2>

          {onOpenFullTrips && (
            <button
              type="button"
              onClick={onOpenFullTrips}
              className="h-8 px-3 rounded-full bg-white hover:bg-[#FAF9F4] text-[12px] font-medium text-[#090909] inline-flex items-center gap-1 shadow-[0_2px_8px_rgba(9,9,9,0.04)] cursor-pointer"
            >
              <span>Trip details</span>
              <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
          )}
        </div>

        {/* Dribbble Screen 1 Pill Pair */}
        <div className="flex items-end gap-2">
          <div style={{ flexGrow: gnssFlex, flexBasis: 0 }} className="min-w-[96px]">
            <div className="text-[11.5px] text-[#5C6472] mb-1.5 pl-1">
              GPS-derived
            </div>
            <div className="h-10 rounded-full bg-[#1E1F22] text-[#F6F5EE] px-4 flex items-center justify-between text-[12.5px] font-medium tabular-nums">
              <span>{gnssPct.toFixed(0)}%</span>
              <span className="text-[#AFAE9E] text-[11.5px]">
                {formatKm(trip.gnssDistanceKm)}
              </span>
            </div>
          </div>

          <div
            style={{ flexGrow: Math.max(26, estFlex), flexBasis: 0 }}
            className="min-w-[88px]"
          >
            <div className="text-[11.5px] text-[#5C6472] mb-1.5 pl-1">
              Estimated
            </div>
            <div className="h-10 rounded-full nmc-hatch-pill border border-[#1E1F22]/75 text-[#090909] px-3.5 flex items-center justify-between text-[12.5px] font-medium tabular-nums">
              <span>{estPct.toFixed(0)}%</span>
            </div>
          </div>
        </div>

        {/* 3-Column Summary */}
        <div className="rounded-[20px] bg-white px-4 py-3.5 space-y-2.5">
          <div className="grid grid-cols-3 gap-2 tabular-nums">
            <div>
              <div className="text-[11px] text-[#8A887C]">Last trip</div>
              <div className="font-display text-[16px] font-medium text-[#090909] mt-0.5">
                {formatKm(trip.lastTripDistanceKm)}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[#8A887C]">GPS</div>
              <div className="font-display text-[16px] font-medium text-[#090909] mt-0.5">
                {formatKm(trip.gnssDistanceKm)}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[#8A887C]">Estimated</div>
              <div className="font-display text-[16px] font-medium text-[#985337] mt-0.5">
                {formatKm(trip.estimatedDistanceKm)}
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-[#ECEAD9] flex items-center justify-between text-[11.5px] tabular-nums">
            <span className="text-[#8A887C]">Last updated</span>
            <span className="font-mono text-[11px] text-[#090909]">
              {formatDateTimeIST(battery.lastUpdatedIso)}
            </span>
          </div>
        </div>
      </section>
    );
  }

  // ---------------------------------------------------------------------------
  // DEDICATED TRIPS SCREEN — EXACT DRIBBBLE SCREEN 1 COMPOSITION
  // ---------------------------------------------------------------------------
  return (
    <div className="max-w-2xl mx-auto space-y-4 animate-view-enter">
      {/* Editorial Title Directly on Cream Canvas */}
      <div className="px-1 pt-1">
        <h1 className="font-display text-[32px] sm:text-[38px] font-light text-[#090909] tracking-[-0.028em] leading-[1.08]">
          Trips
        </h1>
      </div>

      {/* Dribbble Screen 1 Signature Proportional Pill Strip on Cream Canvas */}
      <section aria-label="Trip source proportion" className="px-0.5 pt-0.5 pb-1">
        <div className="flex items-end gap-2">
          <div style={{ flexGrow: gnssFlex, flexBasis: 0 }} className="min-w-[112px]">
            <div className="text-[12px] text-[#2B2A26] mb-1.5 pl-1">
              GPS-derived
            </div>
            <div className="h-[44px] rounded-full bg-[#1E1F22] text-[#F6F5EE] px-4 flex items-center justify-between text-[13px] font-medium tabular-nums">
              <span>{gnssPct.toFixed(0)}%</span>
              <span className="text-[#AFAE9E] text-[12px]">
                {formatKm(trip.gnssDistanceKm)}
              </span>
            </div>
          </div>

          <div
            style={{ flexGrow: Math.max(24, estFlex), flexBasis: 0 }}
            className="min-w-[92px]"
          >
            <div className="text-[12px] text-[#2B2A26] mb-1.5 pl-1">
              Estimated
            </div>
            <div className="h-[44px] rounded-full nmc-hatch-pill border border-[#1E1F22] text-[#090909] px-3.5 flex items-center justify-center text-[13px] font-medium tabular-nums">
              <span>{estPct.toFixed(0)}%</span>
            </div>
          </div>
        </div>
      </section>

      {/* Primary Structured 3-Column Trip Card (matching Dribbble Screen 1 Attribute Card) */}
      <section
        aria-label="Last trip details"
        className="nmc-vessel-light rounded-[28px] p-5 sm:p-6 space-y-5"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-full bg-[#1E1F22] text-[#F6F5EE] flex items-center justify-center shrink-0">
              <Route className="w-4 h-4" strokeWidth={1.75} />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-[17px] font-medium text-[#090909] truncate">
                Last recorded trip
              </h2>
              <div className="text-[12.5px] text-[#7A786E] truncate">
                {battery.id} · {battery.nickname}
              </div>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F7E3B5] text-[#78450A] text-[12px] font-medium shrink-0 tabular-nums">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D48806]" />
            <span>{estPct.toFixed(0)}% Est.</span>
          </span>
        </div>

        {/* 3-Column Attribute Row */}
        <div className="grid grid-cols-3 gap-3 pt-1 tabular-nums">
          <div>
            <div className="text-[12px] text-[#8A887C]">Last trip</div>
            <div className="font-display text-[20px] sm:text-[24px] font-medium text-[#090909] mt-1">
              {formatKm(trip.lastTripDistanceKm)}
            </div>
          </div>

          <div>
            <div className="text-[12px] text-[#8A887C]">GPS-derived</div>
            <div className="font-display text-[20px] sm:text-[24px] font-medium text-[#090909] mt-1">
              {formatKm(trip.gnssDistanceKm)}
            </div>
          </div>

          <div>
            <div className="text-[12px] text-[#8A887C]">Estimated</div>
            <div className="font-display text-[20px] sm:text-[24px] font-medium text-[#985337] mt-1">
              {formatKm(trip.estimatedDistanceKm)}
            </div>
          </div>
        </div>

        {FEATURE_FLAGS.showLifetimeOdometer && trip.lifetimeOdometerKm != null && (
          <div className="pt-3 border-t border-[#E6E3D6] flex items-center justify-between text-[13px] tabular-nums">
            <span className="text-[#8A887C]">Lifetime odometer</span>
            <span className="font-medium text-[#090909]">
              {formatKm(trip.lifetimeOdometerKm)}
            </span>
          </div>
        )}

        <div className="pt-3 border-t border-[#E6E3D6] flex flex-wrap items-center justify-between gap-2 text-[12.5px] tabular-nums">
          <span className="text-[#8A887C]">Last updated</span>
          <span className="font-mono text-[12px] font-medium text-[#090909]">
            {formatDateTimeIST(battery.lastUpdatedIso)}
          </span>
        </div>
      </section>

      {/* Source Explanation Card */}
      <section
        aria-label="Measured versus estimated distance"
        className="nmc-vessel-light rounded-[26px] p-5 space-y-3.5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-[13px] font-medium text-[#090909]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#1E1F22]" />
              <span>Measured satellite distance ({gnssPct.toFixed(1)}%)</span>
            </div>
            <p className="text-[12.5px] text-[#5C6472] leading-relaxed">
              Recorded directly from satellite GNSS while the vehicle is moving.
            </p>
          </div>

          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-[13px] font-medium text-[#090909]">
              <span className="w-2.5 h-2.5 rounded-full border border-[#1E1F22] nmc-hatch-pill" />
              <span>Energy-estimated distance ({estPct.toFixed(1)}%)</span>
            </div>
            <p className="text-[12.5px] text-[#5C6472] leading-relaxed">
              Estimated from battery energy consumed only while satellite GNSS was
              unavailable.
            </p>
          </div>
        </div>

        <div className="pt-2 border-t border-[#E6E3D6]">
          <button
            type="button"
            onClick={() => setRulesOpen((v) => !v)}
            aria-expanded={rulesOpen}
            className="w-full py-1 flex items-center justify-between gap-3 text-left text-[12.5px] font-medium text-[#090909] cursor-pointer"
          >
            <span>How distance is calculated</span>
            <ChevronDown
              className={`w-4 h-4 text-[#5C6472] transition-transform duration-200 ${
                rulesOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {rulesOpen && (
            <div className="pt-2.5 text-[12px] text-[#5C6472] space-y-2 leading-relaxed">
              <p>
                On-device GNSS speed is sampled at 1 Hz and integrated over time with a
                stationary threshold so parked vehicles accumulate zero distance. When
                GNSS speed is unavailable, fix-to-fix satellite distance is used.
              </p>
              <p>
                During GNSS loss, distance is estimated from energy used (Wh divided by
                a vehicle-specific Wh/km factor recalibrated weekly from valid GNSS
                trips). GNSS and estimated distances are stored separately.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
