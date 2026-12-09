import { CustomerAlert } from '../types/customer';
import { formatDateTimeIST } from '../utils/formatters';

interface AlertSectionProps {
  alerts: CustomerAlert[];
}

export function AlertSection({ alerts }: AlertSectionProps) {
  if (alerts.length === 0) return null;

  return (
    <section aria-label="Battery alerts" className="space-y-2.5">
      {alerts.map((alert) => {
        const theme =
          alert.type === 'fault'
            ? {
                bar: '#EF4444',
                badgeBg: 'bg-[#FEF2F2]',
                badgeText: 'text-[#991B1B]',
                label: 'Fault · Action required',
              }
            : alert.type === 'low'
            ? {
                bar: '#F59E0B',
                badgeBg: 'bg-[#FFFBEB]',
                badgeText: 'text-[#92400E]',
                label: 'Low battery · Charge soon',
              }
            : {
                bar: '#334155',
                badgeBg: 'bg-[#F1F5F9]',
                badgeText: 'text-[#1E293B]',
                label: 'Offline · Stale readings',
              };

        return (
          <div
            key={alert.id}
            role={alert.type === 'fault' ? 'alert' : 'status'}
            className="relative bg-white border border-[#E6EAF0] rounded-[10px] pl-4 pr-4 py-3.5 overflow-hidden space-y-1.5"
          >
            <span
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-[3.5px]"
              style={{ backgroundColor: theme.bar }}
            />

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
              <span
                className={`px-2 py-0.5 rounded font-medium ${theme.badgeBg} ${theme.badgeText}`}
              >
                {theme.label}
              </span>
              <span className="font-mono text-[11px] text-[#536278] tabular-nums">
                Last updated {formatDateTimeIST(alert.timestampIso)}
              </span>
            </div>

            <p className="font-display text-[14px] font-semibold text-[#101B2D] leading-snug">
              {alert.whatHappened}
            </p>
            <p className="text-[12.5px] text-[#536278] leading-relaxed">
              {alert.whatItMeans} {alert.actionGuidance}
            </p>
          </div>
        );
      })}
    </section>
  );
}
