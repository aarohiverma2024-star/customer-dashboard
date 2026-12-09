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
      className="max-w-lg mx-auto my-6 space-y-4 animate-view-enter"
    >
      <div className="px-1">
        <h1 className="font-display text-[30px] sm:text-[34px] font-light text-[#090909] tracking-[-0.025em] leading-[1.1]">
          No battery pack assigned yet
        </h1>
      </div>

      <div className="nmc-vessel-light rounded-[28px] p-6 space-y-4">
        <p className="text-[13.5px] text-[#5C6472] leading-relaxed">
          Signed in as <span className="text-[#090909] font-medium">{email}</span>.
          Your account is verified, but no NMC 60V pack is currently linked to this
          email address.
        </p>

        <div className="rounded-[20px] bg-[#F2EFE2] p-4 text-[12.5px] text-[#5C6472] leading-relaxed">
          Customers only view the battery pack assigned to their registered email by a
          fleet administrator. Contact your administrator if your pack was recently
          assigned.
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            className="h-11 px-5 rounded-full bg-[#1E1F22] hover:bg-[#090909] active:scale-95 text-[#F6F5EE] text-[13px] font-medium inline-flex items-center gap-2 transition cursor-pointer disabled:opacity-50"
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
            className="h-11 px-5 rounded-full bg-white hover:bg-[#FAF9F4] active:scale-95 text-[#090909] text-[13px] font-medium inline-flex items-center gap-2 shadow-[0_2px_10px_rgba(9,9,9,0.04)] transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    </section>
  );
}
