import { AlertTriangle, BatteryWarning, WifiOff } from 'lucide-react';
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
        const style =
          alert.type === 'fault'
            ? {
                container: 'bg-red-50/90 border-red-200',
                iconWrap: 'text-[#EF4444]',
                title: 'text-red-950',
                body: 'text-red-900/90',
                badge: 'bg-red-100 text-red-800',
                Icon: AlertTriangle,
              }
            : alert.type === 'low'
            ? {
                container: 'bg-amber-50/95 border-amber-200',
                iconWrap: 'text-[#F59E0B]',
                title: 'text-amber-950',
                body: 'text-amber-900/90',
                badge: 'bg-amber-100 text-amber-800',
                Icon: BatteryWarning,
              }
            : {
                container: 'bg-slate-100 border-slate-300',
                iconWrap: 'text-[#334155]',
                title: 'text-slate-900',
                body: 'text-slate-700',
                badge: 'bg-slate-200 text-slate-800',
                Icon: WifiOff,
              };

        const Icon = style.Icon;

        return (
          <div
            key={alert.id}
            role={alert.type === 'fault' ? 'alert' : 'status'}
            className={`rounded-2xl border p-4 space-y-2 ${style.container}`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <Icon className={`w-4 h-4 shrink-0 ${style.iconWrap}`} />
                <span className={`text-[13.5px] font-semibold ${style.title}`}>
                  {alert.title}
                </span>
              </div>
              <span
                className={`px-2 py-0.5 rounded text-[10.5px] font-medium shrink-0 ${style.badge}`}
              >
                {alert.actionRequired ? 'Action needed' : 'Notice'}
              </span>
            </div>

            <div className={`text-[13px] leading-relaxed space-y-1 ${style.body}`}>
              <p className="font-medium">{alert.whatHappened}</p>
              <p className="text-[12.5px] opacity-90">{alert.whatItMeans}</p>
              <p className="text-[12px] pt-0.5 font-medium">{alert.actionGuidance}</p>
            </div>

            <div className="text-[11px] text-[#64748B] tabular-nums pt-0.5">
              Last updated {formatDateTimeIST(alert.timestampIso)}
            </div>
          </div>
        );
      })}
    </section>
  );
}
