import { BatteryStatus, CustomerTab } from '../types/customer';
import { STATUS_APPEARANCE } from '../utils/formatters';

interface NavBarProps {
  activeTab: CustomerTab;
  onSelectTab: (tab: CustomerTab) => void;
  alertStatus?: BatteryStatus | null;
}

function HomeIcon({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="w-[17px] h-[17px] shrink-0" aria-hidden="true">
      <rect
        x="3.2"
        y="5"
        width="13.6"
        height="10.5"
        rx="2.5"
        stroke="currentColor"
        strokeWidth={active ? 1.85 : 1.55}
      />
      <path
        d="M7 3.5V5M13 3.5V5M6.8 10.25H13.2"
        stroke="currentColor"
        strokeWidth={active ? 1.85 : 1.55}
        strokeLinecap="round"
      />
    </svg>
  );
}

function LocationIcon({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="w-[17px] h-[17px] shrink-0" aria-hidden="true">
      <path
        d="M10 16.6C10 16.6 15.1 12.05 15.1 8.15C15.1 5.3 12.82 3 10 3C7.18 3 4.9 5.3 4.9 8.15C4.9 12.05 10 16.6 10 16.6Z"
        stroke="currentColor"
        strokeWidth={active ? 1.85 : 1.55}
        strokeLinejoin="round"
      />
      <circle
        cx="10"
        cy="8.15"
        r="1.8"
        stroke="currentColor"
        strokeWidth={active ? 1.85 : 1.55}
      />
    </svg>
  );
}

function TripsIcon({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="w-[17px] h-[17px] shrink-0" aria-hidden="true">
      <circle cx="5.5" cy="14.5" r="2" stroke="currentColor" strokeWidth={active ? 1.85 : 1.55} />
      <circle cx="14.5" cy="5.5" r="2" stroke="currentColor" strokeWidth={active ? 1.85 : 1.55} />
      <path
        d="M7.5 14.5H10.75C12.13 14.5 13.25 13.38 13.25 12V8C13.25 6.62 12.13 5.5 10.75 5.5H12.5"
        stroke="currentColor"
        strokeWidth={active ? 1.85 : 1.55}
        strokeLinecap="round"
      />
    </svg>
  );
}

function AccountIcon({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="w-[17px] h-[17px] shrink-0" aria-hidden="true">
      <circle cx="10" cy="7" r="2.8" stroke="currentColor" strokeWidth={active ? 1.85 : 1.55} />
      <path
        d="M4.6 16.1C5.65 13.8 7.65 12.5 10 12.5C12.35 12.5 14.35 13.8 15.4 16.1"
        stroke="currentColor"
        strokeWidth={active ? 1.85 : 1.55}
        strokeLinecap="round"
      />
    </svg>
  );
}

const NAV_ITEMS: Array<{
  id: CustomerTab;
  label: string;
  renderIcon: (active: boolean) => React.ReactNode;
}> = [
  { id: 'home', label: 'Home', renderIcon: (a) => <HomeIcon active={a} /> },
  { id: 'location', label: 'Location', renderIcon: (a) => <LocationIcon active={a} /> },
  { id: 'trips', label: 'Trips', renderIcon: (a) => <TripsIcon active={a} /> },
  { id: 'account', label: 'Account', renderIcon: (a) => <AccountIcon active={a} /> },
];

export function MobileBottomNav({ activeTab, onSelectTab, alertStatus }: NavBarProps) {
  const alertDotHex = alertStatus
    ? alertStatus === 'offline'
      ? '#9CA3AF'
      : STATUS_APPEARANCE[alertStatus].hex
    : null;

  return (
    <div className="md:hidden fixed bottom-0 inset-x-0 z-40 px-3 pb-3 pb-safe pointer-events-none">
      <nav
        aria-label="Mobile navigation"
        className="pointer-events-auto max-w-[400px] mx-auto rounded-full bg-white/95 backdrop-blur-md p-1.5 shadow-[0_10px_30px_rgba(9,9,9,0.10)] border border-white grid grid-cols-4 gap-1"
      >
        {NAV_ITEMS.map(({ id, label, renderIcon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={active ? 'page' : undefined}
              className={`relative h-[44px] rounded-full flex flex-col items-center justify-center gap-0.5 active:scale-95 transition-all cursor-pointer ${
                active
                  ? 'bg-[#1E1F22] text-[#F6F5EE]'
                  : 'text-[#5C6472] hover:text-[#090909]'
              }`}
            >
              <div className="relative">
                {renderIcon(active)}
                {id === 'home' && alertDotHex && (
                  <span
                    className="absolute -top-0.5 -right-1.5 w-[6.5px] h-[6.5px] rounded-full"
                    style={{ backgroundColor: alertDotHex }}
                  />
                )}
              </div>
              <span className="text-[10px] font-medium leading-none">{label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
