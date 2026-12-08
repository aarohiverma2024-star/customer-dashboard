import { Battery, LogOut, RefreshCw, ShieldAlert } from 'lucide-react';

interface EmptyAssignedStateProps {
  email: string;
  onRefresh: () => void;
  refreshing: boolean;
  onSignOut: () => void;
}

export function EmptyAssignedState({
  email,
  onRefresh,
  refreshing,
  onSignOut,
}: EmptyAssignedStateProps) {
  return (
    <div className="nmc-surface rounded-2xl p-6 sm:p-8 text-center max-w-lg mx-auto my-6 space-y-5">
      <div className="w-12 h-12 rounded-2xl bg-[#F1F5F9] border border-[#E2E8F0] mx-auto flex items-center justify-center text-[#475569]">
        <Battery className="w-6 h-6" />
      </div>

      <div className="space-y-2">
        <h2 className="text-[18px] font-semibold text-[#111827]">
          No battery assigned to this account
        </h2>
        <p className="text-[13.5px] text-[#64748B] leading-relaxed">
          Signed in as <strong className="font-medium text-[#111827]">{email}</strong>.
          There is currently no NMC Fleet battery pack linked to this email address.
        </p>
      </div>

      <div className="p-3.5 rounded-xl bg-[#FAFBFD] border border-[#E4E9F0] text-left flex items-start gap-2.5 text-[12px] text-[#475569]">
        <ShieldAlert className="w-4 h-4 text-[#3B82F6] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          For data privacy and security, customers only see the pack assigned to their
          verified email by a fleet administrator. If your battery was recently assigned or
          reassigned, tap refresh or contact your administrator.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshing}
          className="flex-1 h-10 rounded-xl bg-[#0B1220] hover:bg-[#172236] text-white text-[13px] font-medium flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          <span>{refreshing ? 'Checking…' : 'Check assignment'}</span>
        </button>

        <button
          type="button"
          onClick={onSignOut}
          className="flex-1 h-10 rounded-xl border border-[#DCE3EC] bg-white hover:bg-[#F8FAFC] text-[#111827] text-[13px] font-medium flex items-center justify-center gap-2 transition cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );
}
