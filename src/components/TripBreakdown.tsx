import { useState } from 'react';
import { ChevronDown, ChevronUp, Info, Route } from 'lucide-react';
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
  const [showMethod, setShowMethod] = useState(false);
  const { trip } = battery;

  const gnssPct = Math.max(0, Math.min(100, trip.gnssSharePct));
  const estPct = Math.max(0, Math.min(100, trip.estimatedSharePct));

  return (
    <section aria-label="Last trip distance" className="nmc-surface rounded-2xl overflow-hidden">
      <div className="px-5 pt-4 pb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Route className="w-4 h-4 text-[#3B82F6]" />
          <h3 className="text-[14px] font-semibold text-[#111827]">Last trip</h3>
        </div>
        {compact && onOpenFullTrips && (
          <button
            type="button"
            onClick={onOpenFullTrips}
            className="text-[12px] font-medium text-[#3B82F6] hover:text-[#2563EB] cursor-pointer"
          >
            Trip breakdown
          </button>
        )}
      </div>

      <div className="px-5 pb-4 space-y-4">
        {/* Hero Trip Distance + Estimated Share */}
        <div className="flex items-end justify-between gap-4">
          <div>
            <div className="text-[11.5px] font-medium text-[#64748B]">
              Last trip distance
            </div>
            <div className="text-[30px] font-semibold tracking-tight text-[#111827] leading-tight mt-0.5 tabular-nums">
              {formatKm(trip.lastTripDistanceKm)}
            </div>
          </div>

          <div className="text-right">
            <div className="text-[11.5px] font-medium text-[#64748B]">
              Estimated share
            </div>
            <div className="text-[18px] font-semibold text-[#B45309] leading-tight mt-0.5 tabular-nums">
              {estPct.toFixed(0)}%
            </div>
          </div>
        </div>

        {/* GPS vs Energy-Estimated Split Bar */}
        <div className="space-y-2">
          <div className="h-2 w-full rounded-full bg-[#EEF2F6] overflow-hidden flex">
            <div
              className="h-full bg-[#3B82F6]"
              style={{ width: `${gnssPct}%` }}
              title={`GPS-derived: ${gnssPct.toFixed(1)}%`}
            />
            <div
              className="h-full bg-[#F59E0B]"
              style={{ width: `${estPct}%` }}
              title={`Energy-estimated: ${estPct.toFixed(1)}%`}
            />
          </div>

          <div className="space-y-1.5 text-[12.5px] tabular-nums">
            <div className="flex items-center justify-between py-1.5 border-b border-[#F1F5F9]">
              <span className="inline-flex items-center gap-2 text-[#64748B]">
                <span className="w-2 h-2 rounded-full bg-[#3B82F6] shrink-0" />
                GPS-derived
              </span>
              <span className="font-medium text-[#111827]">
                {gnssPct.toFixed(0)}% · {formatKm(trip.gnssDistanceKm)}
              </span>
            </div>

            <div className="flex items-center justify-between py-1.5 border-b border-[#F1F5F9]">
              <span className="inline-flex items-center gap-2 text-[#64748B]">
                <span className="w-2 h-2 rounded-full bg-[#F59E0B] shrink-0" />
                Energy-estimated
              </span>
              <span className="font-medium text-[#111827]">
                {estPct.toFixed(0)}% · {formatKm(trip.estimatedDistanceKm)}
              </span>
            </div>
          </div>
        </div>

        {/* Lifetime Odometer — ONLY displayed when explicitly enabled by client confirmation */}
        {FEATURE_FLAGS.showLifetimeOdometer && trip.lifetimeOdometerKm != null && (
          <div className="pt-2 border-t border-[#E4E9F0] flex items-center justify-between text-[12.5px] tabular-nums">
            <span className="text-[#64748B]">Lifetime odometer</span>
            <span className="font-semibold text-[#111827]">
              {formatKm(trip.lifetimeOdometerKm)}
            </span>
          </div>
        )}

        {/* Expandable Odometer Calculation Transparency (full view) */}
        {!compact && (
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setShowMethod((v) => !v)}
              aria-expanded={showMethod}
              className="w-full flex items-center justify-between py-2 text-[12px] font-medium text-[#475569] hover:text-[#111827] cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-[#3B82F6]" />
                How trip distance is calculated
              </span>
              {showMethod ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>

            {showMethod && (
              <div className="mt-1 p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E4E9F0] text-[12px] text-[#475569] space-y-2 leading-relaxed">
                <p>
                  Distance is measured primarily from 1 Hz GNSS speed with a stationary
                  threshold so parked time never adds distance. If speed is temporarily
                  unavailable, fix-to-fix GNSS distance is used.
                </p>
                <p>
                  During GNSS dropouts (tunnels or covered parking), distance is estimated
                  from battery energy used divided by your vehicle&apos;s efficiency factor{' '}
                  <span className="font-mono text-[#111827]">k</span> (Wh/km), which is
                  recalibrated weekly using valid GNSS trips. GNSS and estimated distances
                  are stored separately.
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="px-5 py-2.5 border-t border-[#E4E9F0] bg-[#FAFBFD] text-[11px] text-[#64748B] tabular-nums">
        Last updated {formatDateTimeIST(battery.lastUpdatedIso)}
      </div>
    </section>
  );
}
