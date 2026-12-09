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
      className={`inline-flex items-center gap-1.5 rounded-full font-medium whitespace-nowrap ${meta.surfaceBg} ${meta.text} ${
        size === 'sm' ? 'px-2.5 py-1 text-[11.5px]' : 'px-3 py-1 text-[12px]'
      }`}
    >
      <span
        aria-hidden="true"
        className={`w-[6px] h-[6px] rounded-full shrink-0 ${meta.dot}`}
      />
      <span>{meta.label}</span>
    </span>
  );
}
