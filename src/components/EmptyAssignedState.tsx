import { LogOut, RefreshCw } from 'lucide-react';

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
    <section
      aria-label="No battery assigned"
      className="max-w-lg mx-auto my-6 bg-white border border-[#E6EAF0] rounded-[12px] p-6 sm:p-7 space-y-5 animate-view-enter"
    >
      <div className="space-y-2">
        <h1 className="font-display text-[20px] sm:text-[22px] font-semibold text-[#101B2D] tracking-[-0.025em] leading-snug">
          No battery pack assigned yet
        </h1>
        <p className="text-[13.5px] text-[#536278] leading-relaxed">
          Signed in as <span className="text-[#101B2D] font-medium">{email}</span>.
          Your account is verified, but no NMC 60V pack is currently linked to this
          email address.
        </p>
      </div>

      <div className="rounded-[10px] bg-[#F6F8FB] border border-[#EEF2F6] p-4 text-[12.5px] text-[#536278] leading-relaxed">
        Customers only see the battery pack assigned to their registered email by a
        fleet administrator. Contact your administrator if your pack was recently
        assigned.
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshing}
          className="h-10 px-4 rounded-[8px] bg-[#0B1220] hover:bg-[#172236] active:scale-[0.99] text-white text-[13px] font-medium inline-flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`}
            strokeWidth={1.8}
          />
          <span>{refreshing ? 'Checking…' : 'Check assignment'}</span>
        </button>

        <button
          type="button"
          onClick={onSignOut}
          className="h-10 px-4 rounded-[8px] border border-[#D5DCE6] bg-white hover:bg-[#FAFBFD] active:scale-[0.99] text-[#101B2D] text-[13px] font-medium inline-flex items-center gap-2 transition-all cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" strokeWidth={1.8} />
          <span>Sign out</span>
        </button>
      </div>
    </section>
  );
}
