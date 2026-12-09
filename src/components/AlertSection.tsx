import { CustomerAlert } from '../types/customer';
import { formatDateTimeIST } from '../utils/formatters';
import { StatusIndicator } from './StatusIndicator';

interface AlertSectionProps {
  alerts: CustomerAlert[];
}

export function AlertSection({ alerts }: AlertSectionProps) {
  if (alerts.length === 0) return null;

  return (
    <section aria-label="Battery alerts" className="space-y-3">
      {alerts.map((alert) => {
        // Exact NMC PDF status colour mapping for alerts:
        // Low -> Amber | Fault -> Red | Offline -> Dark grey
        const style =
          alert.type === 'low'
            ? {
                cardBg: 'bg-[#FFFBEB] border-[#F59E0B]',
                accentBar: 'bg-[#D97706]',
                titleColor: 'text-[#78350F]',
                bodyColor: 'text-[#92400E]',
                metaColor: 'text-[#92400E]',
              }
            : alert.type === 'fault'
            ? {
                cardBg: 'bg-[#FEF2F2] border-[#FCA5A5]',
                accentBar: 'bg-[#DC2626]',
                titleColor: 'text-[#7F1D1D]',
                bodyColor: 'text-[#991B1B]',
                metaColor: 'text-[#991B1B]',
              }
            : {
                cardBg: 'bg-[#E5E7EB] border-[#9CA3AF]',
                accentBar: 'bg-[#374151]',
                titleColor: 'text-[#1F2937]',
                bodyColor: 'text-[#374151]',
                metaColor: 'text-[#4B5563]',
              };

        return (
          <div
            key={alert.id}
            role={alert.type === 'fault' ? 'alert' : 'status'}
            className={`relative overflow-hidden rounded-[24px] border p-5 pl-6 space-y-2.5 shadow-[0_8px_24px_rgba(9,9,9,0.04)] ${style.cardBg}`}
          >
            <span
              aria-hidden="true"
              className={`absolute inset-y-0 left-0 w-1.5 ${style.accentBar}`}
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <StatusIndicator status={alert.type} size="sm" />

              <span className={`font-mono text-[11px] tabular-nums ${style.metaColor}`}>
                {alert.type === 'offline' ? 'Last seen ' : 'Last updated '}
                {formatDateTimeIST(alert.timestampIso)}
              </span>
            </div>

            <p className={`font-display text-[15px] font-medium leading-snug ${style.titleColor}`}>
              {alert.whatHappened}
            </p>
            <p className={`text-[12.5px] leading-relaxed ${style.bodyColor}`}>
              {alert.whatItMeans} {alert.actionGuidance}
            </p>
          </div>
        );
      })}
    </section>
  );
}
