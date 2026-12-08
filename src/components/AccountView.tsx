import { Check, LogOut } from 'lucide-react';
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
  return (
    <div className="space-y-10 animate-view-enter">
      {/* Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="nmc-kicker">Customer Profile</div>
          <h1 className="text-[22px] sm:text-[24px] font-medium text-[#0B1220] tracking-[-0.025em]">
            Account &amp; assigned hardware
          </h1>
        </div>

        <button
          type="button"
          onClick={onSignOut}
          className="self-start sm:self-auto h-9 px-3.5 rounded-[4px] border border-[#CBD5E1] bg-white hover:border-[#0B1220] text-[12.5px] font-medium text-[#0B1220] inline-flex items-center gap-2 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span>Sign out</span>
        </button>
      </div>

      {/* Main Two-Column Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Account & Assignment Ledgers */}
        <div className={isDemoMode ? 'lg:col-span-7 space-y-8' : 'lg:col-span-12 space-y-8'}>
          {/* Authenticated Identity */}
          <section aria-label="Account credentials" className="space-y-3">
            <div className="nmc-kicker">Session Identity</div>
            <div className="border-y border-[#E6EAF0] divide-y divide-[#E6EAF0] text-[13px]">
              <div className="py-3.5 flex items-center justify-between gap-4">
                <span className="text-[#64748B]">Registered email</span>
                <span className="font-medium text-[#0B1220] truncate">{email}</span>
              </div>
              <div className="py-3.5 flex items-center justify-between gap-4">
                <span className="text-[#64748B]">Verification</span>
                <span className="text-[#0B1220]">
                  {isDemoMode ? 'Illustrative Demo Session' : 'Email OTP Verified'}
                </span>
              </div>
              <div className="py-3.5 flex items-center justify-between gap-4">
                <span className="text-[#64748B]">Authorization scope</span>
                <span className="text-[#0B1220]">Assigned pack only (RLS)</span>
              </div>
            </div>
          </section>

          {/* Assigned Battery Hardware Ledger */}
          <section aria-label="Assigned battery pack" className="space-y-3">
            <div className="nmc-kicker">Assigned Pack Hardware</div>
            {battery ? (
              <div className="border-y border-[#E6EAF0] divide-y divide-[#E6EAF0] text-[13px] tabular-nums">
                <div className="py-3.5 flex items-center justify-between gap-4">
                  <span className="text-[#64748B]">Battery ID</span>
                  <span className="font-mono font-medium text-[#0B1220]">
                    {battery.id}
                  </span>
                </div>
                <div className="py-3.5 flex items-center justify-between gap-4">
                  <span className="text-[#64748B]">Nickname</span>
                  <span className="font-medium text-[#0B1220]">{battery.nickname}</span>
                </div>
                <div className="py-3.5 flex items-center justify-between gap-4">
                  <span className="text-[#64748B]">Configuration</span>
                  <span className="text-[#0B1220]">
                    60V 16S · {battery.capacityAh}Ah (21700 NMC)
                  </span>
                </div>
                <div className="py-3.5 flex items-center justify-between gap-4">
                  <span className="text-[#64748B]">Controller</span>
                  <span className="text-[#0B1220]">Daly BMS + 1 Hz GNSS</span>
                </div>
                <div className="py-3.5 flex items-center justify-between gap-4">
                  <span className="text-[#64748B]">Last updated</span>
                  <span className="text-[#0B1220]">
                    {formatDateTimeIST(battery.lastUpdatedIso)}
                  </span>
                </div>
              </div>
            ) : (
              <div className="py-4 border-y border-[#E6EAF0] text-[13px] text-[#64748B]">
                No NMC battery pack is currently assigned to {email}.
              </div>
            )}
            <p className="text-[11.5px] text-[#94A3B8] leading-relaxed">
              Battery pack assignments and reassignments are controlled by your fleet
              administrator and take effect immediately.
            </p>
          </section>
        </div>

        {/* Illustrative Demo Scenario Ledger (only when backend is unconfigured) */}
        {isDemoMode && (
          <section
            aria-label="Illustrative demo scenarios"
            className="lg:col-span-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="nmc-kicker">Illustrative Demo States</span>
              <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#64748B]">
                Sample Data
              </span>
            </div>

            <div className="border-y border-[#E6EAF0] divide-y divide-[#E6EAF0]">
              {DEMO_SCENARIOS.map((item) => {
                const active = demoScenario === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectDemoScenario(item.id)}
                    className={`w-full py-2.5 px-2 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                      active ? 'bg-[#F8FAFC]' : 'hover:bg-[#FAFBFD]'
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
          </section>
        )}
      </div>
    </div>
  );
}
