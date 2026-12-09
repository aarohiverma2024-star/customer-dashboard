import { BatteryStatus } from '../types/customer';
import { STATUS_APPEARANCE } from '../utils/formatters';

interface StatusIndicatorProps {
  status: BatteryStatus;
  size?: 'sm' | 'md';
  variant?: 'light' | 'dark';
}

export function StatusIndicator({
  status,
  size = 'md',
  variant = 'light',
}: StatusIndicatorProps) {
  const meta = STATUS_APPEARANCE[status];

  const toneClasses =
    variant === 'dark'
      ? `${meta.darkSurfaceBg} ${meta.darkBorder} ${meta.darkText}`
      : `${meta.surfaceBg} ${meta.border} ${meta.text}`;

  const dotClass = variant === 'dark' ? meta.darkDot : meta.dot;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap ${toneClasses} ${
        size === 'sm' ? 'px-2.5 py-0.5 text-[11.5px]' : 'px-3 py-1 text-[12px]'
      }`}
    >
      <span
        aria-hidden="true"
        className={`w-[6.5px] h-[6.5px] rounded-full shrink-0 ${dotClass}`}
      />
      <span>{meta.label}</span>
    </span>
  );
}
