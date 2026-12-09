import { RefreshCw } from 'lucide-react';
import { BatteryStatus, CustomerBattery, CustomerTab } from '../types/customer';
import { STATUS_APPEARANCE } from '../utils/formatters';
import { BrandMark } from './BrandMark';
import { StatusIndicator } from './StatusIndicator';

interface HeaderBarProps {
  activeTab: CustomerTab;
  alertStatus: BatteryStatus | null;
  battery: CustomerBattery | null;
  effectiveStatus: BatteryStatus | null;
  isDemoMode: boolean;
  refreshing: boolean;
  onRefresh: () => void;
  onNavigate: (tab: CustomerTab) => void;
}

const NAV_PILLS: Array<{ id: CustomerTab; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'location', label: 'Location' },
  { id: 'trips', label: 'Trips' },
  { id: 'account', label: 'Account' },
];

export function HeaderBar({
  activeTab,
  alertStatus,
  battery,
  effectiveStatus,
  isDemoMode,
  refreshing,
  onRefresh,
  onNavigate,
}: HeaderBarProps) {
  const alertDotHex = alertStatus
    ? alertStatus === 'offline'
      ? '#9CA3AF'
      : STATUS_APPEARANCE[alertStatus].hex
    : null;

  return (
    <header className="pt-safe z-30">
      {isDemoMode && (
        <div className="bg-[#1E1F22] text-[#E8E6D9]">
          <div className="max-w-5xl mx-auto px-4 sm:px-8 h-6 flex items-center justify-between gap-3 text-[10.5px]">
            <span className="font-mono tracking-[0.02em] text-[#F6F5EE] whitespace-nowrap shrink-0">
              Illustrative Demo Data
            </span>
            <span className="text-[#AFAE9E] truncate whitespace-nowrap">
              Sample readings
              <span className="hidden sm:inline"> · Live backend not configured</span>
            </span>
          </div>
        </div>
      )}

      {/* Floating Pill Header matching Dribbble Reference Top Bar */}
      <div className="max-w-5xl mx-auto px-4 sm:px-8 pt-3.5 pb-2 flex items-center justify-between gap-2">
        {/* Left Brand Pill */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="h-[40px] px-3.5 rounded-full bg-white/85 hover:bg-white shadow-[0_2px_10px_rgba(9,9,9,0.03)] inline-flex items-center gap-2 transition cursor-pointer shrink-0"
        >
          <BrandMark className="w-[18px] h-[18px]" />
          <span className="font-display text-[13.5px] font-medium text-[#090909]">
            NMC Fleet
          </span>
        </button>

        {/* Center Desktop Floating Pill Tabs */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-2"
        >
          {NAV_PILLS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`h-[40px] px-4 rounded-full text-[13px] font-medium inline-flex items-center gap-1.5 transition cursor-pointer ${
                  active
                    ? 'bg-[#1E1F22] text-[#F6F5EE] shadow-[0_4px_14px_rgba(9,9,9,0.12)]'
                    : 'bg-white/85 hover:bg-white text-[#090909] shadow-[0_2px_10px_rgba(9,9,9,0.03)]'
                }`}
              >
                <span>{item.label}</span>
                {item.id === 'home' && alertDotHex && (
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: alertDotHex }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Pack Pill + Persistent Battery Status Badge + Circular Refresh Button */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {battery && (
            <span className="hidden sm:inline-flex h-[40px] px-3.5 rounded-full bg-white/85 shadow-[0_2px_10px_rgba(9,9,9,0.03)] items-center font-mono text-[11.5px] font-medium text-[#090909]">
              {battery.id}
            </span>
          )}

          {battery && effectiveStatus && (
            <StatusIndicator status={effectiveStatus} size="md" />
          )}

          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            aria-label="Refresh battery readings"
            title="Refresh readings"
            className="w-[40px] h-[40px] rounded-full bg-white/85 hover:bg-white active:scale-95 shadow-[0_2px_10px_rgba(9,9,9,0.03)] text-[#090909] flex items-center justify-center transition cursor-pointer disabled:opacity-45"
          >
            <RefreshCw
              className={`w-[15px] h-[15px] ${refreshing ? 'animate-spin' : ''}`}
              strokeWidth={1.75}
            />
          </button>
        </div>
      </div>
    </header>
  );
}
