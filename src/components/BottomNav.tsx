import { CustomerTab } from '../types/customer';

interface NavBarProps {
  activeTab: CustomerTab;
  onSelectTab: (tab: CustomerTab) => void;
  hasAlert?: boolean;
}

function PackNavIcon({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="w-[19px] h-[19px]" aria-hidden="true">
      <rect
        x="3.25"
        y="5"
        width="13.5"
        height="10.5"
        rx="1.75"
        stroke="currentColor"
        strokeWidth={active ? 1.85 : 1.5}
      />
      <path
        d="M7 3.5V5M13 3.5V5"
        stroke="currentColor"
        strokeWidth={active ? 1.85 : 1.5}
        strokeLinecap="round"
      />
      <path
        d="M6.75 10.25H13.25"
        stroke="currentColor"
        strokeWidth={active ? 1.85 : 1.5}
        strokeLinecap="round"
      />
    </svg>
  );
}

function LocationNavIcon({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="w-[19px] h-[19px]" aria-hidden="true">
      <path
        d="M10 16.75C10 16.75 15.25 12.1 15.25 8.15C15.25 5.25 12.9 2.9 10 2.9C7.1 2.9 4.75 5.25 4.75 8.15C4.75 12.1 10 16.75 10 16.75Z"
        stroke="currentColor"
        strokeWidth={active ? 1.85 : 1.5}
        strokeLinejoin="round"
      />
      <circle
        cx="10"
        cy="8.15"
        r="1.85"
        stroke="currentColor"
        strokeWidth={active ? 1.85 : 1.5}
      />
    </svg>
  );
}

function TripsNavIcon({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="w-[19px] h-[19px]" aria-hidden="true">
      <circle
        cx="5.5"
        cy="14.5"
        r="2"
        stroke="currentColor"
        strokeWidth={active ? 1.85 : 1.5}
      />
      <circle
        cx="14.5"
        cy="5.5"
        r="2"
        stroke="currentColor"
        strokeWidth={active ? 1.85 : 1.5}
      />
      <path
        d="M7.5 14.5H10.75C12.13 14.5 13.25 13.38 13.25 12V8C13.25 6.62 12.13 5.5 10.75 5.5H12.5"
        stroke="currentColor"
        strokeWidth={active ? 1.85 : 1.5}
        strokeLinecap="round"
      />
    </svg>
  );
}

function AccountNavIcon({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="w-[19px] h-[19px]" aria-hidden="true">
      <circle
        cx="10"
        cy="7"
        r="2.9"
        stroke="currentColor"
        strokeWidth={active ? 1.85 : 1.5}
      />
      <path
        d="M4.5 16.25C5.55 13.85 7.6 12.5 10 12.5C12.4 12.5 14.45 13.85 15.5 16.25"
        stroke="currentColor"
        strokeWidth={active ? 1.85 : 1.5}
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
  { id: 'home', label: 'Overview', renderIcon: (a) => <PackNavIcon active={a} /> },
  { id: 'location', label: 'Location', renderIcon: (a) => <LocationNavIcon active={a} /> },
  { id: 'trips', label: 'Trips', renderIcon: (a) => <TripsNavIcon active={a} /> },
  { id: 'account', label: 'Account', renderIcon: (a) => <AccountNavIcon active={a} /> },
];

export function MobileBottomNav({ activeTab, onSelectTab, hasAlert }: NavBarProps) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/97 backdrop-blur-md border-t border-[#E6EAF0] pb-safe"
    >
      <div className="grid grid-cols-4 h-[58px] max-w-md mx-auto px-1">
        {NAV_ITEMS.map(({ id, label, renderIcon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={active ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-1 active:scale-95 transition-all cursor-pointer ${
                active ? 'text-[#101B2D]' : 'text-[#64748B] hover:text-[#101B2D]'
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 w-6 h-[2px] rounded-b bg-[#356AE6]"
                />
              )}
              <div className="relative">
                {renderIcon(active)}
                {id === 'home' && hasAlert && (
                  <span className="absolute -top-0.5 -right-1.5 w-[6px] h-[6px] rounded-full bg-[#EF4444]" />
                )}
              </div>
              <span
                className={`text-[10.5px] leading-none ${
                  active ? 'font-semibold text-[#101B2D]' : 'font-medium'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
