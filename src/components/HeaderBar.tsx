import { RefreshCw, User } from 'lucide-react';
import { BatteryStatus, CustomerBattery, CustomerTab } from '../types/customer';
import { formatTimeIST } from '../utils/formatters';
import { BrandMark } from './BrandMark';
import { StatusIndicator } from './StatusIndicator';

interface HeaderBarProps {
  battery: CustomerBattery | null;
  effectiveStatus: BatteryStatus | null;
  isDemoMode: boolean;
  refreshing: boolean;
  onRefresh: () => void;
  onNavigate: (tab: CustomerTab) => void;
}

export function HeaderBar({
  battery,
  effectiveStatus,
  isDemoMode,
  refreshing,
  onRefresh,
  onNavigate,
}: HeaderBarProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/92 backdrop-blur-md border-b border-[#E4E9F0] pt-safe">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <BrandMark className="w-7 h-7" />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[13.5px] font-semibold text-[#111827] tracking-tight truncate">
                NMC Fleet
              </span>
              {isDemoMode && (
                <span className="px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200 text-[10px] font-medium text-amber-800 whitespace-nowrap">
                  Illustrative Demo Data
                </span>
              )}
            </div>
            {battery ? (
              <div className="text-[11px] text-[#64748B] truncate tabular-nums flex items-center gap-1.5">
                {effectiveStatus && (
                  <span
                    className={`sm:hidden inline-block w-1.5 h-1.5 rounded-full shrink-0 ${
                      effectiveStatus === 'charging'
                        ? 'bg-[#10B981]'
                        : effectiveStatus === 'discharging'
                        ? 'bg-[#3B82F6]'
                        : effectiveStatus === 'low'
                        ? 'bg-[#F59E0B]'
                        : effectiveStatus === 'fault'
                        ? 'bg-[#EF4444]'
                        : effectiveStatus === 'offline'
                        ? 'bg-[#334155]'
                        : 'bg-[#64748B]'
                    }`}
                  />
                )}
                <span className="font-mono font-medium text-[#111827]">{battery.id}</span>
                <span>·</span>
                <span className="truncate">{battery.nickname}</span>
                <span className="hidden sm:inline">·</span>
                <span className="hidden sm:inline shrink-0">
                  Updated {formatTimeIST(battery.lastUpdatedIso)}
                </span>
              </div>
            ) : (
              <div className="text-[11px] text-[#64748B]">Customer Companion</div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {battery && effectiveStatus && (
            <div className="hidden sm:block">
              <StatusIndicator status={effectiveStatus} size="sm" />
            </div>
          )}

          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            aria-label="Refresh battery data"
            className="w-9 h-9 rounded-lg border border-transparent hover:border-[#E4E9F0] hover:bg-[#F5F7FA] text-[#475569] hover:text-[#111827] flex items-center justify-center transition cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('account')}
            aria-label="Open customer account"
            className="w-9 h-9 rounded-lg border border-[#E4E9F0] bg-[#FAFBFD] hover:bg-[#F1F5F9] text-[#111827] flex items-center justify-center transition cursor-pointer"
          >
            <User className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
