export function LoadingSkeleton() {
  return (
    <div
      className="space-y-4 animate-pulse"
      aria-busy="true"
      aria-label="Loading battery telemetry"
    >
      <div className="h-10 w-52 rounded-full bg-white/60" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 space-y-4">
          <div className="rounded-[28px] bg-white/75 h-60" />
          <div className="rounded-[28px] bg-[#1E1F22]/85 h-72" />
        </div>
        <div className="lg:col-span-6 space-y-4">
          <div className="rounded-[28px] bg-white/75 h-64" />
          <div className="rounded-[28px] bg-white/75 h-52" />
        </div>
      </div>
    </div>
  );
}
