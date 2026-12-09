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
      className="bg-white border border-[#E6EAF0] rounded-[12px] overflow-hidden"
    >
      <div className="px-5 sm:px-7 py-4 border-b border-[#E6EAF0] flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-[16px] font-semibold text-[#101B2D]">
            Last charge session
          </h2>
          {showTime && battery.lastChargeSession && (
            <p className="font-mono text-[11.5px] text-[#536278] mt-0.5 tabular-nums">
              Completed {formatDateTimeIST(battery.lastChargeSession.endTimeIso)} ·{' '}
              {battery.lastChargeSession.durationMins} min (+
              {battery.lastChargeSession.energyAddedKwh.toFixed(2)} kWh)
            </p>
          )}
        </div>

        {showGraph && (
          <div className="flex items-center gap-4 text-[11.5px] text-[#536278]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-[2px] bg-[#356AE6]" />
              Terminal Voltage (V)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-[2px] bg-[#10B981]" />
              Current (A)
            </span>
          </div>
        )}
      </div>

      {showGraph && battery.chargeHistory && (
        <div className="h-[230px] w-full px-3 pt-4 pb-2">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={battery.chargeHistory}
              margin={{ top: 6, right: 4, left: -16, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="2 4" stroke="#EEF2F6" vertical={false} />
              <XAxis
                dataKey="time"
                tick={{ fontSize: 10.5, fill: '#536278' }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                yAxisId="v"
                orientation="left"
                domain={['dataMin - 1', 'dataMax + 1']}
                tick={{ fontSize: 10.5, fill: '#356AE6' }}
                tickLine={false}
                axisLine={false}
                unit=" V"
              />
              <YAxis
                yAxisId="a"
                orientation="right"
                tick={{ fontSize: 10.5, fill: '#059669' }}
                tickLine={false}
                axisLine={false}
                unit=" A"
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#101B2D',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '8px 10px',
                  fontSize: '11.5px',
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
                stroke="#356AE6"
                strokeWidth={1.8}
                dot={false}
              />
              <Line
                yAxisId="a"
                type="monotone"
                dataKey="current"
                name="Current"
                stroke="#10B981"
                strokeWidth={1.8}
                dot={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="px-5 sm:px-7 py-2.5 border-t border-[#E6EAF0] bg-white font-mono text-[11px] text-[#536278] tabular-nums">
        Last updated:{' '}
        <span className="font-medium text-[#101B2D]">
          {formatDateTimeIST(battery.lastUpdatedIso)}
        </span>
      </div>
    </section>
  );
}
