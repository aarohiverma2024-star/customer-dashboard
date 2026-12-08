import { useState } from 'react';
import { Check, ChevronDown, LogOut } from 'lucide-react';
import { DEMO_SCENARIOS, DemoScenarioId } from '../data/demoScenarios';
import { CustomerBattery } from '../types/customer';
import { formatDateTimeIST } from '../utils/formatters';

interface AccountViewProps {
  email: string;
  battery: CustomerBattery | null;
  isDemoMode: boolean;
  demoScenario: DemoScenarioId;
  onSelectDemoScenario: (id: DemoScenarioId) => void;
  onSignOut: () => void;
}

export function AccountView({
  email,
  battery,
  isDemoMode,
  demoScenario,
  onSelectDemoScenario,
  onSignOut,
}: AccountViewProps) {
  const [demoDrawerOpen, setDemoDrawerOpen] = useState(false);
  const initial = (email.trim()[0] ?? 'C').toUpperCase();

  return (
    <div className="max-w-2xl space-y-7 animate-view-enter">
      {/* Native Profile Header — full unobstructed email readability */}
      <div className="flex items-center gap-3.5">
        <div
          aria-hidden="true"
          className="w-11 h-11 rounded-full bg-[#0B1220] text-white flex items-center justify-center text-[15px] font-medium shrink-0"
        >
          {initial}
        </div>
        <div className="min-w-0">
          <h1 className="text-[16.5px] sm:text-[18.5px] font-medium text-[#0B1220] break-all leading-snug">
            {email}
          </h1>
          <div className="text-[12.5px] text-[#64748B] mt-0.5">
            {isDemoMode
              ? 'Illustrative Demo Session · Sample data'
              : 'Verified Email OTP Session'}
          </div>
        </div>
      </div>

      {/* Assigned Battery Hardware Specification */}
      <section aria-label="Assigned battery pack" className="space-y-2.5">
        <h2 className="text-[14px] font-medium text-[#0B1220]">
          Assigned battery pack
        </h2>

        {battery ? (
          <div className="rounded-xl bg-[#F5F7FA] divide-y divide-[#E5E9F0] text-[13.5px] tabular-nums">
            <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-4">
              <span className="text-[#64748B]">Battery ID</span>
              <span className="font-mono text-[13px] font-medium text-[#0B1220]">
                {battery.id}
              </span>
            </div>
            <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-4">
              <span className="text-[#64748B]">Pack nickname</span>
              <span className="font-medium text-[#0B1220]">{battery.nickname}</span>
            </div>
            <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-4">
              <span className="text-[#64748B]">Architecture</span>
              <span className="text-[#0B1220]">
                60V 16S · {battery.capacityAh}Ah NMC
              </span>
            </div>
            <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-4">
              <span className="text-[#64748B]">Telemetry hardware</span>
              <span className="text-[#0B1220]">Daly BMS + 1 Hz GNSS</span>
            </div>
            <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-4">
              <span className="text-[#64748B]">Last updated</span>
              <span className="text-[#0B1220]">
                {formatDateTimeIST(battery.lastUpdatedIso)}
              </span>
            </div>
          </div>
        ) : (
          <div className="rounded-xl bg-[#F5F7FA] px-4 sm:px-5 py-4 text-[13.5px] text-[#64748B]">
            No NMC battery pack is currently assigned to {email}.
          </div>
        )}
      </section>

      {/* Security & Privacy Policy */}
      <section aria-label="Account security" className="space-y-2.5">
        <h2 className="text-[14px] font-medium text-[#0B1220]">
          Security &amp; access control
        </h2>

        <div className="rounded-xl bg-[#F5F7FA] divide-y divide-[#E5E9F0] text-[13.5px]">
          <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-4">
            <span className="text-[#64748B]">Authentication</span>
            <span className="text-[#0B1220]">Passwordless email verification</span>
          </div>
          <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-4">
            <span className="text-[#64748B]">Data isolation</span>
            <span className="text-[#0B1220]">Server-enforced email RLS</span>
          </div>
        </div>

        <p className="text-[12px] text-[#64748B] leading-relaxed px-0.5">
          Battery pack assignments are managed exclusively by your fleet administrator.
          If a pack is reassigned, previous access ends immediately.
        </p>
      </section>

      {/* Collapsible Illustrative Demo Scenarios (only when backend .env is unconfigured) */}
      {isDemoMode && (
        <section
          aria-label="Illustrative demo scenarios"
          className="rounded-xl border border-[#ECEFF4] overflow-hidden"
        >
          <button
            type="button"
            onClick={() => setDemoDrawerOpen((v) => !v)}
            aria-expanded={demoDrawerOpen}
            className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#FAFBFD] transition-colors cursor-pointer"
          >
            <div>
              <div className="text-[13.5px] font-medium text-[#0B1220]">
                Illustrative demo states
              </div>
              <div className="text-[11.5px] text-[#64748B]">
                Active sample:{' '}
                {DEMO_SCENARIOS.find((s) => s.id === demoScenario)?.label}
              </div>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-[#64748B] transition-transform duration-200 ${
                demoDrawerOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {demoDrawerOpen && (
            <div className="border-t border-[#ECEFF4] divide-y divide-[#F1F5F9]">
              {DEMO_SCENARIOS.map((item) => {
                const active = demoScenario === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectDemoScenario(item.id)}
                    className={`w-full px-4 sm:px-5 py-2.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                      active ? 'bg-[#F5F7FA]' : 'hover:bg-[#FAFBFD]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div
                        className={`text-[13px] ${
                          active
                            ? 'font-medium text-[#0B1220]'
                            : 'font-normal text-[#334155]'
                        }`}
                      >
                        {item.label}
                      </div>
                      <div className="font-mono text-[11px] text-[#94A3B8] truncate">
                        {item.caption}
                      </div>
                    </div>
                    {active && (
                      <Check
                        className="w-3.5 h-3.5 text-[#0B1220] shrink-0"
                        strokeWidth={2}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Dedicated Sign-Out Action Row */}
      <div className="pt-1">
        <button
          type="button"
          onClick={onSignOut}
          className="w-full sm:w-auto h-11 px-5 rounded-xl border border-[#DCE2EC] bg-white hover:bg-[#F5F7FA] active:scale-[0.99] text-[13.5px] font-medium text-[#0B1220] inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          <LogOut className="w-4 h-4" strokeWidth={1.75} />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );
}
