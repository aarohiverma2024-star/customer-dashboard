import { BatteryCharging, MapPin, Route, User } from 'lucide-react';
import { CustomerTab } from '../types/customer';

interface NavBarProps {
  activeTab: CustomerTab;
  onSelectTab: (tab: CustomerTab) => void;
  hasAlert?: boolean;
}

const NAV_ITEMS: Array<{
  id: CustomerTab;
  label: string;
  Icon: typeof BatteryCharging;
}> = [
  { id: 'home', label: 'Home', Icon: BatteryCharging },
  { id: 'location', label: 'Location', Icon: MapPin },
  { id: 'trips', label: 'Trips', Icon: Route },
  { id: 'account', label: 'Account', Icon: User },
];

export function MobileBottomNav({ activeTab, onSelectTab, hasAlert }: NavBarProps) {
  return (
    <nav
      aria-label="Primary navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E4E9F0] pb-safe"
    >
      <div className="grid grid-cols-4 h-16 max-w-md mx-auto px-2">
        {NAV_ITEMS.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={active ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-1 rounded-xl my-1 transition-colors cursor-pointer ${
                active ? 'text-[#0B1220]' : 'text-[#64748B] hover:text-[#111827]'
              }`}
            >
              {active && (
                <span className="absolute top-0.5 w-6 h-[2.5px] rounded-full bg-[#3B82F6]" />
              )}
              <div className="relative">
                <Icon
                  className={`w-[19px] h-[19px] ${
                    active ? 'text-[#0B1220]' : 'text-[#64748B]'
                  }`}
                  strokeWidth={active ? 2.2 : 1.75}
                />
                {id === 'home' && hasAlert && (
                  <span className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-[#EF4444] ring-2 ring-white" />
                )}
              </div>
              <span
                className={`text-[11px] leading-none ${
                  active ? 'font-semibold text-[#0B1220]' : 'font-medium'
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

export function DesktopTabBar({ activeTab, onSelectTab, hasAlert }: NavBarProps) {
  return (
    <nav
      aria-label="Desktop navigation"
      className="hidden md:flex items-center gap-1 border-b border-[#E4E9F0] bg-white"
    >
      <div className="max-w-4xl mx-auto w-full px-6 flex items-center gap-6">
        {NAV_ITEMS.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={active ? 'page' : undefined}
              className={`relative flex items-center gap-2 py-3 text-[13px] transition-colors cursor-pointer ${
                active
                  ? 'font-semibold text-[#0B1220]'
                  : 'font-medium text-[#64748B] hover:text-[#111827]'
              }`}
            >
              <Icon className="w-4 h-4" strokeWidth={active ? 2.1 : 1.75} />
              <span>{label}</span>
              {id === 'home' && hasAlert && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#EF4444]" />
              )}
              {active && (
                <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#0B1220]" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
