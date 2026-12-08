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
      className="py-8 sm:py-14 max-w-md space-y-6 animate-view-enter"
    >
      <div className="space-y-2">
        <h1 className="text-[22px] sm:text-[26px] font-medium text-[#0B1220] tracking-[-0.03em] leading-snug">
          No battery pack assigned yet
        </h1>
        <p className="text-[13.5px] text-[#64748B] leading-relaxed">
          Signed in as <span className="text-[#0B1220] font-medium">{email}</span>.
          Your account is active, but no NMC 60V pack is currently linked to this email
          address.
        </p>
      </div>

      <div className="rounded-xl bg-[#F5F7FA] p-4 text-[12.5px] text-[#475569] leading-relaxed">
        For security, you can only access the battery assigned to your verified email by
        your fleet administrator. Unassigned batteries remain restricted on the server.
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshing}
          className="h-10 px-4 rounded-lg bg-[#0B1220] hover:bg-[#172236] active:scale-[0.99] text-white text-[13px] font-medium inline-flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`}
            strokeWidth={1.75}
          />
          <span>{refreshing ? 'Checking…' : 'Check assignment'}</span>
        </button>

        <button
          type="button"
          onClick={onSignOut}
          className="h-10 px-4 rounded-lg border border-[#DCE2EC] bg-white hover:bg-[#F5F7FA] active:scale-[0.99] text-[#0B1220] text-[13px] font-medium inline-flex items-center gap-2 transition-all cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span>Sign out</span>
        </button>
      </div>
    </section>
  );
}
