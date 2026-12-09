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
        // Tactile warm card treatment from Dribbble Screen 1 adapted to exact NMC PDF status colours
        const style =
          alert.type === 'low'
            ? {
                cardBg: 'bg-[#F5D061]',
                pillBg: 'bg-white/85 text-[#78450A]',
                dot: 'bg-[#D48806]',
                titleColor: 'text-[#090909]',
                bodyColor: 'text-[#2B2512]',
                metaColor: 'text-[#5C4B1B]',
                badge: 'Low battery',
              }
            : alert.type === 'fault'
            ? {
                cardBg: 'bg-[#FAD9D6]',
                pillBg: 'bg-white/90 text-[#991B1B]',
                dot: 'bg-[#DC2626]',
                titleColor: 'text-[#090909]',
                bodyColor: 'text-[#4A1818]',
                metaColor: 'text-[#7A2E2E]',
                badge: 'Fault reported',
              }
            : {
                cardBg: 'bg-[#DFDDD1]',
                pillBg: 'bg-white/85 text-[#2B2E34]',
                dot: 'bg-[#3F434A]',
                titleColor: 'text-[#090909]',
                bodyColor: 'text-[#373A40]',
                metaColor: 'text-[#5C6472]',
                badge: 'Offline (>10 min)',
              };

        return (
          <div
            key={alert.id}
            role={alert.type === 'fault' ? 'alert' : 'status'}
            className={`rounded-[24px] p-5 space-y-2.5 ${style.cardBg}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11.5px] font-medium ${style.pillBg}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                <span>{style.badge}</span>
              </span>

              <span className={`font-mono text-[11px] tabular-nums ${style.metaColor}`}>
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
