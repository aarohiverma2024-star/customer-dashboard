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
      className="py-8 sm:py-14 max-w-lg space-y-6 animate-view-enter"
    >
      <div className="space-y-2">
        <div className="nmc-kicker">Pack Assignment Status</div>
        <h1 className="text-[24px] sm:text-[28px] font-medium text-[#0B1220] tracking-[-0.03em] leading-snug">
          No battery pack is assigned to this account.
        </h1>
        <p className="text-[13.5px] text-[#64748B] leading-relaxed pt-1">
          Authenticated as <span className="text-[#0B1220] font-medium">{email}</span>.
          There is currently no NMC Fleet 60V pack linked to this email address.
        </p>
      </div>

      <div className="py-4 border-y border-[#E6EAF0] text-[12.5px] text-[#475569] leading-relaxed">
        Customer accounts only view the pack assigned to their verified email by a fleet
        administrator. Unassigned packs and packs reassigned to another operator are
        immediately restricted on the server.
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshing}
          className="h-10 px-4 rounded-[4px] bg-[#0B1220] hover:bg-[#182338] text-white text-[13px] font-medium inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`}
            strokeWidth={1.75}
          />
          <span>{refreshing ? 'Checking assignment…' : 'Check assignment'}</span>
        </button>

        <button
          type="button"
          onClick={onSignOut}
          className="h-10 px-4 rounded-[4px] border border-[#CBD5E1] bg-white hover:border-[#0B1220] text-[#0B1220] text-[13px] font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span>Sign out</span>
        </button>
      </div>
    </section>
  );
}
