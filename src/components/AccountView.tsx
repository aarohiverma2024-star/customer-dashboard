import { LogOut } from 'lucide-react';
import { CustomerBattery } from '../types/customer';
import { formatDateTimeIST } from '../utils/formatters';

interface AccountViewProps {
  email: string;
  battery: CustomerBattery | null;
  isDemoMode: boolean;
  onSignOut: () => void;
}

export function AccountView({
  email,
  battery,
  isDemoMode,
  onSignOut,
}: AccountViewProps) {
  const initial = (email.trim()[0] ?? 'C').toUpperCase();

  return (
    <div className="max-w-2xl space-y-5 animate-view-enter">
      {/* Customer Identity Panel */}
      <section
        aria-label="Customer account"
        className="bg-white border border-[#E6EAF0] rounded-[12px] p-5 sm:p-6 flex items-center gap-3.5"
      >
        <div
          aria-hidden="true"
          className="w-11 h-11 rounded-full bg-[#0B1220] text-white font-display flex items-center justify-center text-[15px] font-semibold shrink-0"
        >
          {initial}
        </div>
        <div className="min-w-0">
          <div className="text-[11.5px] text-[#536278]">Registered email</div>
          <h1 className="font-display text-[16.5px] sm:text-[18.5px] font-semibold text-[#101B2D] break-all leading-snug">
            {email}
          </h1>
          <div className="text-[12px] text-[#536278] mt-0.5">
            {isDemoMode
              ? 'Illustrative Demo Data · Sample session'
              : 'Email-verified customer session'}
          </div>
        </div>
      </section>

      {/* Assigned Battery Pack Details */}
      <section
        aria-label="Assigned battery pack"
        className="bg-white border border-[#E6EAF0] rounded-[12px] overflow-hidden"
      >
        <div className="px-5 sm:px-6 py-3.5 border-b border-[#EEF2F6]">
          <h2 className="font-display text-[15px] font-semibold text-[#101B2D]">
            Assigned battery pack
          </h2>
        </div>

        {battery ? (
          <div className="divide-y divide-[#EEF2F6] text-[13.5px] tabular-nums">
            <div className="px-5 sm:px-6 py-3.5 flex items-center justify-between gap-4">
              <span className="text-[#536278]">Battery ID</span>
              <span className="font-mono text-[13px] font-medium text-[#101B2D]">
                {battery.id}
              </span>
            </div>
            <div className="px-5 sm:px-6 py-3.5 flex items-center justify-between gap-4">
              <span className="text-[#536278]">Battery nickname</span>
              <span className="font-medium text-[#101B2D]">{battery.nickname}</span>
            </div>
            <div className="px-5 sm:px-6 py-3.5 flex items-center justify-between gap-4">
              <span className="text-[#536278]">Pack specification</span>
              <span className="text-[#101B2D]">
                60V 16S · {battery.capacityAh}Ah NMC
              </span>
            </div>
            <div className="px-5 sm:px-6 py-3.5 flex items-center justify-between gap-4">
              <span className="text-[#536278]">Last updated</span>
              <span className="font-mono text-[12.5px] text-[#101B2D]">
                {formatDateTimeIST(battery.lastUpdatedIso)}
              </span>
            </div>
          </div>
        ) : (
          <div className="px-5 sm:px-6 py-4 text-[13.5px] text-[#536278]">
            No battery pack is currently assigned to {email}.
          </div>
        )}

        <div className="px-5 sm:px-6 py-3 border-t border-[#EEF2F6] bg-[#FAFBFD] text-[12px] text-[#536278] leading-relaxed">
          Battery pack assignments are managed by your fleet administrator. Contact your
          administrator if you need an assignment update.
        </div>
      </section>

      {/* Sign Out Action */}
      <div className="pt-1">
        <button
          type="button"
          onClick={onSignOut}
          className="w-full sm:w-auto h-11 px-5 rounded-[10px] border border-[#D5DCE6] bg-white hover:bg-[#FAFBFD] active:scale-[0.99] text-[13.5px] font-medium text-[#101B2D] inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          <LogOut className="w-4 h-4" strokeWidth={1.8} />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );
}
