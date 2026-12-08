import { BatteryStatus } from '../types/customer';
import { STATUS_APPEARANCE } from '../utils/formatters';

interface StatusIndicatorProps {
  status: BatteryStatus;
  size?: 'sm' | 'md';
}

export function StatusIndicator({ status, size = 'md' }: StatusIndicatorProps) {
  const meta = STATUS_APPEARANCE[status];
  const isOffline = status === 'offline';

  return (
    <span
      className={`inline-flex items-center gap-2 font-medium whitespace-nowrap ${
        size === 'sm' ? 'text-[11.5px]' : 'text-[12.5px]'
      } ${isOffline ? 'text-[#475569]' : 'text-[#0B1220]'}`}
    >
      <span className="relative flex items-center justify-center w-2 h-2 shrink-0">
        {(status === 'charging' || status === 'discharging') && (
          <span
            className="absolute inset-0 rounded-full opacity-30"
            style={{ backgroundColor: meta.hex, transform: 'scale(1.8)' }}
          />
        )}
        <span
          className="relative w-[7px] h-[7px] rounded-full"
          style={{ backgroundColor: meta.hex }}
        />
      </span>
      <span>{meta.label}</span>
    </span>
  );
}
