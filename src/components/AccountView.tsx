import { LogOut } from 'lucide-react';
import { BatteryStatus, CustomerBattery } from '../types/customer';
import { formatDateTimeIST } from '../utils/formatters';
import { StatusIndicator } from './StatusIndicator';

interface AccountViewProps {
  email: string;
  battery: CustomerBattery | null;
  effectiveStatus: BatteryStatus | null;
  isDemoMode: boolean;
  onSignOut: () => void;
}

export function AccountView({
  email,
  battery,
  effectiveStatus,
  isDemoMode,
  onSignOut,
}: AccountViewProps) {
  const initial = (email.trim()[0] ?? 'C').toUpperCase();
  const isOffline = effectiveStatus === 'offline';
  const packValueTone = isOffline ? 'text-[#6B7280]' : 'text-[#090909]';

  return (
    <div className="max-w-2xl mx-auto space-y-4 animate-view-enter">
      {/* Editorial Title Directly on Cream Canvas */}
      <div className="px-1 pt-1">
        <h1 className="font-display text-[32px] sm:text-[38px] font-light text-[#090909] tracking-[-0.028em] leading-[1.08]">
          Account
        </h1>
      </div>

      {/* Primary Profile & Assigned Pack Card */}
      <section
        aria-label="Customer account and pack details"
        className="nmc-vessel-light rounded-[28px] p-5 sm:p-6 space-y-5"
      >
        <div className="flex items-center gap-3.5">
          <div
            aria-hidden="true"
            className="w-12 h-12 rounded-full bg-[#1E1F22] text-[#F6F5EE] font-display flex items-center justify-center text-[17px] font-medium shrink-0"
          >
            {initial}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] text-[#7A786E]">Registered email</span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#EFECE0] text-[#5C6472] text-[11px] font-medium shrink-0">
                {isDemoMode ? 'Demo session' : 'Email verified'}
              </span>
            </div>
            <h2 className="font-display text-[16px] sm:text-[18px] font-medium text-[#090909] truncate leading-snug mt-0.5">
              {email}
            </h2>
          </div>
        </div>

        {/* Assigned Hardware Attributes + Consistent NMC PDF Status Badge */}
        {battery ? (
          <>
            <div className="pt-3 border-t border-[#E6E3D6] flex items-center justify-between gap-2">
              <span className="text-[12px] font-medium text-[#5C6472]">
                Assigned battery pack
              </span>
              {effectiveStatus && (
                <StatusIndicator status={effectiveStatus} size="sm" />
              )}
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="min-w-0">
                <div className="text-[11.5px] text-[#8A887C]">Battery ID</div>
                <div className={`font-mono text-[13.5px] sm:text-[14.5px] font-medium mt-1 truncate ${packValueTone}`}>
                  {battery.id}
                </div>
              </div>

              <div className="min-w-0">
                <div className="text-[11.5px] text-[#8A887C]">Nickname</div>
                <div className={`text-[13.5px] sm:text-[14.5px] font-medium mt-1 truncate ${packValueTone}`}>
                  {battery.nickname}
                </div>
              </div>

              <div className="min-w-0">
                <div className="text-[11.5px] text-[#8A887C]">Pack spec</div>
                <div className={`text-[13.5px] sm:text-[14.5px] font-medium mt-1 tabular-nums truncate ${packValueTone}`}>
                  {battery.capacityAh ? `60V · ${battery.capacityAh}Ah` : '60V · 16S'}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#E6E3D6] flex flex-wrap items-center justify-between gap-2 text-[12px] tabular-nums">
              <span className="text-[#8A887C]">
                {isOffline ? 'Last seen' : 'Last updated'}
              </span>
              <span className={`font-mono font-medium ${packValueTone}`}>
                {formatDateTimeIST(
                  isOffline ? battery.lastSeenIso : battery.lastUpdatedIso
                )}
              </span>
            </div>
          </>
        ) : (
          <div className="pt-2 border-t border-[#E6E3D6] text-[13px] text-[#5C6472]">
            No battery pack is currently assigned to this email address.
          </div>
        )}
      </section>

      {/* Access Guidance & Sign-Out Vessel */}
      <section
        aria-label="Session management"
        className="nmc-vessel-dark rounded-[28px] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="space-y-1 max-w-md">
          <div className="font-display text-[17px] font-normal text-[#F6F5EE]">
            Pack assignment &amp; session
          </div>
          <p className="text-[12.5px] text-[#AFAE9E] leading-relaxed">
            Battery assignments are managed by your fleet administrator. Contact your
            administrator if you need an assignment change.
          </p>
        </div>

        <button
          type="button"
          onClick={onSignOut}
          className="h-11 px-5 rounded-full bg-[#F6F5EE] hover:bg-white active:scale-95 text-[#090909] text-[13px] font-medium inline-flex items-center justify-center gap-2 shrink-0 transition cursor-pointer"
        >
          <LogOut className="w-4 h-4" strokeWidth={1.75} />
          <span>Sign out</span>
        </button>
      </section>
    </div>
  );
}
