import { RefreshCw } from 'lucide-react';
import { BatteryStatus, CustomerBattery, CustomerTab } from '../types/customer';
import { formatTimeIST } from '../utils/formatters';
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
  const isOffline = effectiveStatus === 'offline';

  return (
    <header className="sticky top-0 z-40 bg-white/96 backdrop-blur-md border-b border-[#E6EAF0] pt-safe">
      {/* Honest sample-data notice when local .env is unconfigured (no developer controls) */}
      {isDemoMode && (
        <div className="bg-[#0B1220] text-[#CBD5E1]">
          <div className="max-w-5xl mx-auto px-4 sm:px-8 h-6 flex items-center justify-between gap-3 text-[10.5px]">
            <span className="font-mono tracking-[0.02em] text-white/95 whitespace-nowrap shrink-0">
              Illustrative Demo Data
            </span>
            <span className="text-[#94A3B8] truncate whitespace-nowrap">
              Sample readings
              <span className="hidden sm:inline"> · Live backend not configured</span>
            </span>
          </div>
        </div>
      )}

      {/* Primary Brand & Navigation Row */}
      <div className="max-w-5xl mx-auto px-4 sm:px-8 h-[50px] flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2 shrink-0 text-left cursor-pointer"
          >
            <BrandMark className="w-[19px] h-[19px]" />
            <span className="font-display text-[14.5px] font-semibold tracking-[-0.02em] text-[#101B2D]">
              NMC Fleet
            </span>
          </button>

          {battery && (
            <div className="hidden lg:flex items-center gap-2 pl-3 border-l border-[#E6EAF0] text-[12px] min-w-0">
              <span className="font-mono font-medium text-[#101B2D]">
                {battery.id}
              </span>
              <span className="text-[#CBD5E1]">·</span>
              <span className="text-[#536278] truncate max-w-[150px]">
                {battery.nickname}
              </span>
            </div>
          )}
        </div>

        {/* Desktop Navigation */}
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
                    ? 'font-semibold text-[#101B2D]'
                    : 'font-medium text-[#536278] hover:text-[#101B2D]'
                }`}
              >
                <span>{item.label}</span>
                {item.id === 'home' && hasAlert && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#EF4444]" />
                )}
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#356AE6]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Status Badge, Desktop Timestamp & Refresh */}
        <div className="flex items-center gap-2.5 shrink-0">
          {battery && effectiveStatus && (
            <>
              <span className="hidden sm:inline font-mono text-[11px] text-[#536278] tabular-nums">
                {isOffline ? 'Last seen ' : 'Last updated '}
                {formatTimeIST(
                  isOffline ? battery.lastSeenIso : battery.lastUpdatedIso
                )}
              </span>
              <StatusIndicator status={effectiveStatus} size="sm" />
            </>
          )}

          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            aria-label="Refresh battery telemetry"
            title="Refresh telemetry"
            className="w-8 h-8 -mr-1 rounded-md text-[#536278] hover:text-[#101B2D] hover:bg-[#F1F4F9] active:scale-95 flex items-center justify-center transition cursor-pointer disabled:opacity-40"
          >
            <RefreshCw
              className={`w-[14px] h-[14px] ${refreshing ? 'animate-spin' : ''}`}
              strokeWidth={1.8}
            />
          </button>
        </div>
      </div>

      {/* Compact Mobile Identity & Timestamp Sub-bar (PDF Section 5 Header compliance) */}
      {battery && (
        <div className="lg:hidden border-t border-[#EEF2F6] bg-[#FAFBFD]">
          <div className="max-w-5xl mx-auto px-4 sm:px-8 h-7 flex items-center justify-between gap-3 text-[11px]">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="font-mono font-medium text-[#101B2D] shrink-0">
                {battery.id}
              </span>
              <span className="text-[#CBD5E1]">·</span>
              <span className="text-[#536278] truncate">{battery.nickname}</span>
            </div>

            <span className="sm:hidden font-mono text-[10.5px] text-[#536278] tabular-nums shrink-0">
              {isOffline ? 'Seen ' : 'Updated '}
              {formatTimeIST(
                isOffline ? battery.lastSeenIso : battery.lastUpdatedIso
              )}
            </span>
          </div>
        </div>
      )}
    </header>
  );
}
