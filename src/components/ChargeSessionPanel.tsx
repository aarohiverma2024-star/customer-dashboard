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
    <section
      aria-label="Last charge session"
      className="max-w-2xl mx-auto nmc-vessel-light rounded-[28px] p-5 sm:p-6 space-y-4"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-[18px] font-medium text-[#090909]">
            Last charge session
          </h2>
          {showTime && battery.lastChargeSession && (
            <p className="font-mono text-[11.5px] text-[#5C6472] mt-0.5 tabular-nums">
              Completed {formatDateTimeIST(battery.lastChargeSession.endTimeIso)} ·{' '}
              {battery.lastChargeSession.durationMins} min (+
              {battery.lastChargeSession.energyAddedKwh.toFixed(2)} kWh)
            </p>
          )}
        </div>

        {showGraph && (
          <div className="flex items-center gap-4 text-[11.5px] text-[#5C6472]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-[2px] bg-[#1E1F22]" />
              Terminal Voltage (V)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-[2px] bg-[#16A34A]" />
              Current (A)
            </span>
          </div>
        )}
      </div>

      {showGraph && battery.chargeHistory && (
        <div className="h-[230px] w-full rounded-[20px] bg-white p-3">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={battery.chargeHistory}
              margin={{ top: 6, right: 4, left: -16, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="2 4" stroke="#ECEAD9" vertical={false} />
              <XAxis
                dataKey="time"
                tick={{ fontSize: 10.5, fill: '#7A786E' }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                yAxisId="v"
                orientation="left"
                domain={['dataMin - 1', 'dataMax + 1']}
                tick={{ fontSize: 10.5, fill: '#090909' }}
                tickLine={false}
                axisLine={false}
                unit=" V"
              />
              <YAxis
                yAxisId="a"
                orientation="right"
                tick={{ fontSize: 10.5, fill: '#16A34A' }}
                tickLine={false}
                axisLine={false}
                unit=" A"
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1E1F22',
                  border: 'none',
                  borderRadius: '14px',
                  padding: '8px 12px',
                  fontSize: '11.5px',
                  color: '#F6F5EE',
                }}
                formatter={(value: number, name: string) => {
                  if (name === 'Terminal Voltage') return [`${value.toFixed(1)} V`, name];
                  const sign = value > 0 ? '+' : '−';
                  return [`${sign}${Math.abs(value).toFixed(1)} A`, name];
                }}
                labelFormatter={(label) => `${label} IST`}
              />
              <ReferenceLine yAxisId="a" y={0} stroke="#D5D2C4" strokeDasharray="3 3" />
              <Line
                yAxisId="v"
                type="monotone"
                dataKey="terminalVoltage"
                name="Terminal Voltage"
                stroke="#1E1F22"
                strokeWidth={2}
                dot={false}
              />
              <Line
                yAxisId="a"
                type="monotone"
                dataKey="current"
                name="Current"
                stroke="#22C55E"
                strokeWidth={2}
                dot={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="font-mono text-[11px] text-[#7A786E] tabular-nums">
        Last updated {formatDateTimeIST(battery.lastUpdatedIso)}
      </div>
    </section>
  );
}
