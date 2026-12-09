import { BatteryStatus } from '../types/customer';
import { STATUS_APPEARANCE } from '../utils/formatters';

interface StatusIndicatorProps {
  status: BatteryStatus;
  size?: 'sm' | 'md';
}

export function StatusIndicator({ status, size = 'md' }: StatusIndicatorProps) {
  const meta = STATUS_APPEARANCE[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[6px] border font-medium whitespace-nowrap ${meta.surfaceBg} ${meta.border} ${meta.text} ${
        size === 'sm' ? 'px-2 py-0.5 text-[11.5px]' : 'px-2.5 py-1 text-[12px]'
      }`}
    >
      <span
        aria-hidden="true"
        className="w-[6.5px] h-[6.5px] rounded-full shrink-0"
        style={{ backgroundColor: meta.hex }}
      />
      <span>{meta.label}</span>
    </span>
  );
}
