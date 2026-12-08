export function LoadingSkeleton() {
  return (
    <div className="space-y-4 animate-pulse" aria-busy="true" aria-label="Loading battery data">
      <div className="nmc-surface rounded-2xl p-5 space-y-5">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <div className="h-5 w-24 rounded bg-slate-200" />
            <div className="h-6 w-40 rounded bg-slate-200" />
          </div>
          <div className="h-7 w-24 rounded-md bg-slate-200" />
        </div>
        <div className="h-14 w-28 rounded bg-slate-200" />
        <div className="grid grid-cols-16 gap-1 h-7">
          {Array.from({ length: 16 }).map((_, idx) => (
            <div key={idx} className="rounded-[3px] bg-slate-200" />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-4 pt-3 border-t border-[#E4E9F0]">
          <div className="h-12 rounded bg-slate-100" />
          <div className="h-12 rounded bg-slate-100" />
        </div>
      </div>

      <div className="nmc-surface rounded-2xl h-44 bg-white" />
    </div>
  );
}
