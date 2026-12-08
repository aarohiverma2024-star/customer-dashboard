import { RefreshCw } from 'lucide-react';
import { BatteryStatus, CustomerBattery, CustomerTab } from '../types/customer';
import { BrandMark } from './BrandMark';
import { StatusIndicator } from './StatusIndicator';

interface HeaderBarProps {
  activeTab: CustomerTab;
  hasAlert: boolean;
  battery: CustomerBattery | null;
  effectiveStatus: BatteryStatus | null;
  isDemoMode: boolean;
  refreshing: boolean;
  onRefresh: () => void;
  onNavigate: (tab: CustomerTab) => void;
}

const DESKTOP_LINKS: Array<{ id: CustomerTab; label: string }> = [
  { id: 'home', label: 'Overview' },
  { id: 'location', label: 'Location' },
  { id: 'trips', label: 'Trips' },
  { id: 'account', label: 'Account' },
];

export function HeaderBar({
  activeTab,
  hasAlert,
  battery,
  effectiveStatus,
  isDemoMode,
  refreshing,
  onRefresh,
  onNavigate,
}: HeaderBarProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E6EAF0] pt-safe">
      {isDemoMode && (
        <div className="bg-[#0B1220] text-slate-300 border-b border-white/10">
          <div className="max-w-5xl mx-auto px-4 sm:px-8 h-6 flex items-center justify-between text-[10px] tracking-[0.06em]">
            <span className="font-mono uppercase text-white/90">
              Illustrative Demo Data
            </span>
            <button
              type="button"
              onClick={() => onNavigate('account')}
              className="text-slate-300 hover:text-white underline underline-offset-2 cursor-pointer"
            >
              Switch sample state
            </button>
          </div>
        </div>
      )}

      <div className="max-w-5xl mx-auto px-4 sm:px-8 h-[52px] flex items-center justify-between gap-4">
        {/* Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
        >
          <BrandMark className="w-[17px] h-[17px]" />
          <span className="text-[12.5px] font-semibold tracking-[0.04em] uppercase text-[#0B1220]">
            NMC Fleet
          </span>
        </button>

        {/* Inline Desktop Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 h-full"
        >
          {DESKTOP_LINKS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative h-full inline-flex items-center gap-1.5 text-[13px] transition-colors cursor-pointer ${
                  active
                    ? 'font-medium text-[#0B1220]'
                    : 'font-normal text-[#64748B] hover:text-[#0B1220]'
                }`}
              >
                <span>{item.label}</span>
                {item.id === 'home' && hasAlert && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#EF4444]" />
                )}
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#0B1220]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Pack Telemetry Anchor */}
        <div className="flex items-center gap-3.5 shrink-0">
          {battery && effectiveStatus && (
            <div className="flex items-center gap-3">
              <span
                className={`font-mono text-[11.5px] text-[#64748B] ${
                  activeTab === 'home' ? 'inline' : 'hidden sm:inline'
                }`}
              >
                {battery.id}
              </span>
              <span className="hidden sm:inline text-[#E2E8F0]">/</span>
              <div className={activeTab === 'home' ? 'hidden sm:block' : 'block'}>
                <StatusIndicator status={effectiveStatus} size="sm" />
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            aria-label="Refresh battery telemetry"
            title="Refresh telemetry"
            className="w-8 h-8 -mr-1.5 rounded-md text-[#64748B] hover:text-[#0B1220] hover:bg-[#F8FAFC] flex items-center justify-center transition cursor-pointer disabled:opacity-40"
          >
            <RefreshCw className={`w-[14px] h-[14px] ${refreshing ? 'animate-spin' : ''}`} strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </header>
  );
}
