import {
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { FEATURE_FLAGS } from '../config/features';
import { CustomerBattery } from '../types/customer';
import { formatDateTimeIST } from '../utils/formatters';

interface ChargeSessionPanelProps {
  battery: CustomerBattery;
}

/**
 * Rendered ONLY when client-confirmed feature flags
 * (VITE_ENABLE_CHARGE_GRAPH / VITE_ENABLE_LAST_CHARGE_TIME) are enabled.
 * Disabled by default per Section 8 & 9 of the NMC Battery Pack Monitoring Plan.
 */
export function ChargeSessionPanel({ battery }: ChargeSessionPanelProps) {
  const showGraph =
    FEATURE_FLAGS.showChargeGraph &&
    Array.isArray(battery.chargeHistory) &&
    battery.chargeHistory.length > 0;
  const showTime =
    FEATURE_FLAGS.showLastChargeTime && Boolean(battery.lastChargeSession);

  if (!showGraph && !showTime) return null;

  return (
    <section aria-label="Last charge session" className="nmc-surface rounded-2xl overflow-hidden">
      <div className="px-5 py-4 border-b border-[#E4E9F0] flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-[14px] font-semibold text-[#111827]">
            Last charge session
          </h3>
          {showTime && battery.lastChargeSession && (
            <p className="text-[12px] text-[#64748B] mt-0.5 tabular-nums">
              Completed {formatDateTimeIST(battery.lastChargeSession.endTimeIso)} ·{' '}
              {battery.lastChargeSession.durationMins} min (+
              {battery.lastChargeSession.energyAddedKwh.toFixed(2)} kWh)
            </p>
          )}
        </div>

        {showGraph && (
          <div className="flex items-center gap-3 text-[11px] text-[#64748B]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-0.5 bg-[#3B82F6] rounded" />
              Voltage (V)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-0.5 bg-[#10B981] rounded" />
              Current (A)
            </span>
          </div>
        )}
      </div>

      {showGraph && battery.chargeHistory && (
        <div className="px-3 pt-4 pb-2 h-[220px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={battery.chargeHistory}
              margin={{ top: 6, right: 4, left: -16, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="2 4" stroke="#E4E9F0" vertical={false} />
              <XAxis
                dataKey="time"
                tick={{ fontSize: 11, fill: '#64748B' }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                yAxisId="v"
                orientation="left"
                domain={['dataMin - 1', 'dataMax + 1']}
                tick={{ fontSize: 11, fill: '#3B82F6' }}
                tickLine={false}
                axisLine={false}
                unit=" V"
              />
              <YAxis
                yAxisId="a"
                orientation="right"
                tick={{ fontSize: 11, fill: '#10B981' }}
                tickLine={false}
                axisLine={false}
                unit=" A"
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0B1220',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '8px 10px',
                  fontSize: '12px',
                  color: '#F8FAFC',
                }}
                formatter={(value: number, name: string) => {
                  if (name === 'Terminal Voltage') return [`${value.toFixed(1)} V`, name];
                  const sign = value > 0 ? '+' : '−';
                  return [`${sign}${Math.abs(value).toFixed(1)} A`, name];
                }}
                labelFormatter={(label) => `${label} IST`}
              />
              <ReferenceLine yAxisId="a" y={0} stroke="#CBD5E1" strokeDasharray="3 3" />
              <Line
                yAxisId="v"
                type="monotone"
                dataKey="terminalVoltage"
                name="Terminal Voltage"
                stroke="#3B82F6"
                strokeWidth={2}
                dot={false}
              />
              <Line
                yAxisId="a"
                type="monotone"
                dataKey="current"
                name="Current"
                stroke="#10B981"
                strokeWidth={2}
                dot={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="px-5 py-2.5 border-t border-[#E4E9F0] bg-[#FAFBFD] text-[11px] text-[#64748B] tabular-nums">
        Last updated {formatDateTimeIST(battery.lastUpdatedIso)}
      </div>
    </section>
  );
}
