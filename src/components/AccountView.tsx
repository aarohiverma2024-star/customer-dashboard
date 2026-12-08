import { Cpu, LogOut, Mail, ShieldCheck } from 'lucide-react';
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
    <div className="space-y-4 animate-view-enter">
      {/* Customer Profile */}
      <section className="nmc-surface rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E4E9F0]">
          <h2 className="text-[15px] font-semibold text-[#111827]">Customer account</h2>
          <p className="text-[12px] text-[#64748B] mt-0.5">
            Verified access to your assigned NMC Fleet battery pack
          </p>
        </div>

        <div className="divide-y divide-[#F1F5F9]">
          <div className="px-5 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-[13px] text-[#64748B]">
              <Mail className="w-4 h-4 text-[#94A3B8]" />
              <span>Registered email</span>
            </div>
            <span className="text-[13px] font-medium text-[#111827] truncate">
              {email}
            </span>
          </div>

          <div className="px-5 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-[13px] text-[#64748B]">
              <ShieldCheck className="w-4 h-4 text-[#10B981]" />
              <span>Authentication</span>
            </div>
            <span className="text-[12.5px] font-medium text-[#111827]">
              {isDemoMode ? 'Illustrative Demo Session' : 'Verified Email OTP'}
            </span>
          </div>
        </div>
      </section>

      {/* Assigned Battery Identity */}
      <section className="nmc-surface rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E4E9F0] flex items-center justify-between gap-2">
          <div>
            <h3 className="text-[15px] font-semibold text-[#111827]">
              Assigned battery pack
            </h3>
            <p className="text-[12px] text-[#64748B] mt-0.5">
              Pack assignment is managed by your fleet administrator
            </p>
          </div>
          <Cpu className="w-4 h-4 text-[#3B82F6] shrink-0" />
        </div>

        {battery ? (
          <div className="divide-y divide-[#F1F5F9]">
            <div className="px-5 py-3.5 flex items-center justify-between gap-3">
              <span className="text-[13px] text-[#64748B]">Battery ID</span>
              <span className="font-mono text-[13px] font-semibold text-[#0B1220] bg-[#F1F5F9] px-2 py-0.5 rounded">
                {battery.id}
              </span>
            </div>
            <div className="px-5 py-3.5 flex items-center justify-between gap-3">
              <span className="text-[13px] text-[#64748B]">Nickname</span>
              <span className="text-[13px] font-medium text-[#111827]">
                {battery.nickname}
              </span>
            </div>
            <div className="px-5 py-3.5 flex items-center justify-between gap-3">
              <span className="text-[13px] text-[#64748B]">Pack architecture</span>
              <span className="text-[13px] font-medium text-[#111827] tabular-nums">
                60V 16S · {battery.capacityAh}Ah · Daly BMS
              </span>
            </div>
            <div className="px-5 py-3.5 flex items-center justify-between gap-3">
              <span className="text-[13px] text-[#64748B]">Last updated</span>
              <span className="text-[12.5px] font-medium text-[#111827] tabular-nums">
                {formatDateTimeIST(battery.lastUpdatedIso)}
              </span>
            </div>
          </div>
        ) : (
          <div className="px-5 py-4 text-[13px] text-[#64748B]">
            No battery pack is currently assigned to {email}.
          </div>
        )}
      </section>

      {/* Demo Scenario Switcher — shown ONLY when backend is not configured */}
      {isDemoMode && (
        <section className="nmc-surface rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-[14px] font-semibold text-[#111827]">
                Illustrative Demo Scenarios
              </h3>
              <p className="text-[12px] text-[#64748B] mt-0.5">
                Inspect every battery condition, offline state, and empty assignment state
              </p>
            </div>
            <span className="px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-[10.5px] font-medium text-amber-800 shrink-0">
              Sample only
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {DEMO_SCENARIOS.map((item) => {
              const active = demoScenario === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectDemoScenario(item.id)}
                  className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                    active
                      ? 'border-[#0B1220] bg-[#0B1220] text-white'
                      : 'border-[#E4E9F0] bg-[#FAFBFD] hover:bg-[#F1F5F9] text-[#111827]'
                  }`}
                >
                  <div className="text-[12.5px] font-semibold">{item.label}</div>
                  <div
                    className={`text-[11px] truncate mt-0.5 ${
                      active ? 'text-slate-300' : 'text-[#64748B]'
                    }`}
                  >
                    {item.caption}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Sign Out */}
      <button
        type="button"
        onClick={onSignOut}
        className="w-full h-11 rounded-xl border border-[#DCE3EC] bg-white hover:bg-red-50 hover:border-red-200 hover:text-red-700 text-[#111827] text-[13.5px] font-medium flex items-center justify-center gap-2 transition cursor-pointer"
      >
        <LogOut className="w-4 h-4" />
        <span>Sign out</span>
      </button>
    </div>
  );
}
