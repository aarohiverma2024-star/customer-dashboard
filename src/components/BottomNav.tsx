import { Activity, Compass, Route, User } from 'lucide-react';
import { CustomerTab } from '../types/customer';

interface NavBarProps {
  activeTab: CustomerTab;
  onSelectTab: (tab: CustomerTab) => void;
  hasAlert?: boolean;
}

const NAV_ITEMS: Array<{
  id: CustomerTab;
  label: string;
  Icon: typeof Activity;
}> = [
  { id: 'home', label: 'Overview', Icon: Activity },
  { id: 'location', label: 'Location', Icon: Compass },
  { id: 'trips', label: 'Trips', Icon: Route },
  { id: 'account', label: 'Account', Icon: User },
];

export function MobileBottomNav({ activeTab, onSelectTab, hasAlert }: NavBarProps) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/96 backdrop-blur-md border-t border-[#E6EAF0] pb-safe"
    >
      <div className="grid grid-cols-4 h-[58px] max-w-md mx-auto px-1">
        {NAV_ITEMS.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={active ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                active ? 'text-[#0B1220]' : 'text-[#94A3B8] hover:text-[#475569]'
              }`}
            >
              <div className="relative">
                <Icon
                  className="w-[18px] h-[18px]"
                  strokeWidth={active ? 2 : 1.55}
                />
                {id === 'home' && hasAlert && (
                  <span className="absolute -top-0.5 -right-1.5 w-[6px] h-[6px] rounded-full bg-[#EF4444]" />
                )}
              </div>
              <span
                className={`text-[10.5px] tracking-[0.01em] leading-none ${
                  active ? 'font-medium text-[#0B1220]' : 'font-normal'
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
