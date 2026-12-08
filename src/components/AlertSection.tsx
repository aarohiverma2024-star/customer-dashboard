import { CustomerAlert } from '../types/customer';
import { formatDateTimeIST } from '../utils/formatters';

interface AlertSectionProps {
  alerts: CustomerAlert[];
}

export function AlertSection({ alerts }: AlertSectionProps) {
  if (alerts.length === 0) return null;

  return (
    <section aria-label="Battery notices" className="space-y-2.5">
      {alerts.map((alert) => {
        const theme =
          alert.type === 'fault'
            ? {
                bar: '#EF4444',
                surface: 'bg-[#FEF2F2]/75',
                label: 'Fault reported · Contact administrator',
                labelText: 'text-[#B91C1C]',
              }
            : alert.type === 'low'
            ? {
                bar: '#F59E0B',
                surface: 'bg-[#FFFBEB]/85',
                label: 'Low battery · Charge recommended',
                labelText: 'text-[#B45309]',
              }
            : {
                bar: '#334155',
                surface: 'bg-[#F5F7FA]',
                label: 'Offline · Showing last known data',
                labelText: 'text-[#334155]',
              };

        return (
          <div
            key={alert.id}
            role={alert.type === 'fault' ? 'alert' : 'status'}
            className={`relative rounded-xl ${theme.surface} pl-4 pr-4 py-3.5 overflow-hidden space-y-1`}
          >
            <span
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-[3px]"
              style={{ backgroundColor: theme.bar }}
            />

            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 text-[11.5px]">
              <span className={`font-medium ${theme.labelText}`}>{theme.label}</span>
              <span className="text-[#64748B] tabular-nums">
                Last updated {formatDateTimeIST(alert.timestampIso)}
              </span>
            </div>

            <p className="text-[13.5px] font-medium text-[#0B1220] leading-snug pt-0.5">
              {alert.whatHappened}
            </p>
            <p className="text-[12.5px] text-[#475569] leading-relaxed">
              {alert.whatItMeans} {alert.actionGuidance}
            </p>
          </div>
        );
      })}
    </section>
  );
}
