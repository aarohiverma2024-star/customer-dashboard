export function LoadingSkeleton() {
  return (
    <div
      className="space-y-7 animate-pulse"
      aria-busy="true"
      aria-label="Loading battery telemetry"
    >
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <div className="h-6 w-40 rounded bg-[#F1F5F9]" />
          <div className="h-3.5 w-32 rounded bg-[#F1F5F9]" />
        </div>
        <div className="h-4 w-20 rounded bg-[#F1F5F9]" />
      </div>

      <div className="flex items-center justify-between gap-6">
        <div className="space-y-3">
          <div className="h-20 w-36 rounded bg-[#F1F5F9]" />
          <div className="h-4 w-52 rounded bg-[#F1F5F9]" />
        </div>
        <div className="h-36 w-24 rounded-xl bg-[#F1F5F9]" />
      </div>

      <div className="rounded-xl bg-[#F5F7FA] h-24 w-full" />
      <div className="rounded-xl bg-[#F5F7FA] h-48 w-full" />
    </div>
  );
}
