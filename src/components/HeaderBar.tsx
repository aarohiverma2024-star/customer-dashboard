import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, RefreshCw } from 'lucide-react';
import { DEMO_SCENARIOS, DemoScenarioId } from '../data/demoScenarios';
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
  demoScenario: DemoScenarioId;
  onSelectDemoScenario: (id: DemoScenarioId) => void;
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
  demoScenario,
  onSelectDemoScenario,
  refreshing,
  onRefresh,
  onNavigate,
}: HeaderBarProps) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const pickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!pickerOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setPickerOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [pickerOpen]);

  const activeScenarioMeta =
    DEMO_SCENARIOS.find((s) => s.id === demoScenario) ?? DEMO_SCENARIOS[0];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#ECEFF4] pt-safe">
      {/* Slim Illustrative Demo Strip with Instant State Picker */}
      {isDemoMode && (
        <div className="bg-[#0B1220] text-[#CBD5E1]">
          <div className="max-w-5xl mx-auto px-4 sm:px-8 h-7 flex items-center justify-between text-[11px]">
            <span className="font-mono text-[10.5px] tracking-[0.03em] text-white/90">
              Illustrative Demo Data
            </span>

            <div ref={pickerRef} className="relative">
              <button
                type="button"
                onClick={() => setPickerOpen((v) => !v)}
                aria-expanded={pickerOpen}
                className="inline-flex items-center gap-1 text-[11px] text-[#E2E8F0] hover:text-white cursor-pointer"
              >
                <span className="text-[#94A3B8]">State:</span>
                <span className="font-medium text-white">{activeScenarioMeta.label}</span>
                <ChevronDown className="w-3 h-3 text-[#94A3B8]" />
              </button>

              {pickerOpen && (
                <div className="absolute right-0 mt-1.5 w-60 rounded-lg bg-[#0B1220] border border-white/15 shadow-xl py-1 z-50">
                  {DEMO_SCENARIOS.map((item) => {
                    const selected = item.id === demoScenario;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          onSelectDemoScenario(item.id);
                          setPickerOpen(false);
                        }}
                        className={`w-full px-3 py-2 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer ${
                          selected ? 'bg-white/10 text-white' : 'text-slate-300 hover:bg-white/5'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-[12px] font-medium leading-tight">
                            {item.label}
                          </div>
                          <div className="font-mono text-[10px] text-slate-400 truncate mt-0.5">
                            {item.caption}
                          </div>
                        </div>
                        {selected && <Check className="w-3.5 h-3.5 text-[#3B82F6] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="max-w-5xl mx-auto px-4 sm:px-8 h-[52px] flex items-center justify-between gap-4">
        {/* Brand Identity */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
        >
          <BrandMark className="w-[19px] h-[19px]" />
          <span className="text-[14px] font-medium tracking-[-0.018em] text-[#0B1220]">
            NMC Fleet
          </span>
        </button>

        {/* Desktop Inline Navigation */}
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

        {/* Contextual Pack / Refresh Anchor */}
        <div className="flex items-center gap-3 shrink-0">
          {battery && effectiveStatus && (
            <div className="flex items-center gap-2.5">
              {activeTab === 'home' ? (
                <span className="text-[11.5px] text-[#64748B] tabular-nums">
                  {formatTimeIST(battery.lastUpdatedIso)}
                </span>
              ) : (
                <>
                  <span className="font-mono text-[11.5px] text-[#64748B] hidden sm:inline">
                    {battery.id}
                  </span>
                  <StatusIndicator status={effectiveStatus} size="sm" />
                </>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            aria-label="Refresh battery telemetry"
            title="Refresh telemetry"
            className="w-8 h-8 -mr-1.5 rounded-md text-[#64748B] hover:text-[#0B1220] hover:bg-[#F5F7FA] active:scale-95 flex items-center justify-center transition cursor-pointer disabled:opacity-40"
          >
            <RefreshCw
              className={`w-[14px] h-[14px] ${refreshing ? 'animate-spin' : ''}`}
              strokeWidth={1.75}
            />
          </button>
        </div>
      </div>
    </header>
  );
}
