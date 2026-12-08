import { CustomerAlert } from '../types/customer';
import { formatDateTimeIST } from '../utils/formatters';

interface AlertSectionProps {
  alerts: CustomerAlert[];
}

export function AlertSection({ alerts }: AlertSectionProps) {
  if (alerts.length === 0) return null;

  return (
    <section aria-label="Battery alerts" className="space-y-3">
      {alerts.map((alert) => {
        const accentHex =
          alert.type === 'fault'
            ? '#EF4444'
            : alert.type === 'low'
            ? '#F59E0B'
            : '#334155';

        const kickerLabel =
          alert.type === 'fault'
            ? 'Fault · Action Required'
            : alert.type === 'low'
            ? 'Low Battery · Action Needed'
            : 'Offline · Last Known Readings';

        const kickerColor =
          alert.type === 'fault'
            ? 'text-[#B91C1C]'
            : alert.type === 'low'
            ? 'text-[#B45309]'
            : 'text-[#334155]';

        return (
          <div
            key={alert.id}
            role={alert.type === 'fault' ? 'alert' : 'status'}
            className="border-y border-r border-[#E6EAF0] bg-[#FAFBFD] pl-4 pr-4 py-3.5 space-y-1.5"
            style={{ borderLeft: `3px solid ${accentHex}` }}
          >
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
              <span
                className={`font-mono text-[10.5px] font-medium uppercase tracking-[0.07em] ${kickerColor}`}
              >
                {kickerLabel}
              </span>
              <span className="text-[11px] text-[#64748B] tabular-nums">
                Last updated {formatDateTimeIST(alert.timestampIso)}
              </span>
            </div>

            <p className="text-[13.5px] font-medium text-[#0B1220] leading-snug">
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
