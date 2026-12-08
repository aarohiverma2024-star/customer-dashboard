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
      className={`inline-flex items-center gap-1.5 rounded-md border font-medium whitespace-nowrap ${meta.surfaceBg} ${meta.border} ${meta.text} ${
        size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      }`}
    >
      <span
        className={`rounded-full shrink-0 ${meta.dot} ${
          size === 'sm' ? 'w-1.5 h-1.5' : 'w-2 h-2'
        }`}
      />
      <span>{meta.label}</span>
    </span>
  );
}
