export function LoadingSkeleton() {
  return (
    <div
      className="space-y-4 animate-pulse"
      aria-busy="true"
      aria-label="Loading battery telemetry"
    >
      <div className="bg-white border border-[#E6EAF0] rounded-[12px] p-5 sm:p-7 space-y-5">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <div className="h-6 w-40 rounded bg-[#E8EDF4]" />
            <div className="h-3.5 w-32 rounded bg-[#E8EDF4]" />
          </div>
          <div className="h-6 w-20 rounded bg-[#E8EDF4]" />
        </div>

        <div className="h-16 w-28 rounded bg-[#E8EDF4]" />
        <div className="h-4 w-full rounded bg-[#E8EDF4]" />

        <div className="grid grid-cols-2 gap-6 pt-4 border-t border-[#EEF2F6]">
          <div className="h-12 rounded bg-[#F1F4F9]" />
          <div className="h-12 rounded bg-[#F1F4F9]" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 bg-white border border-[#E6EAF0] rounded-[12px] h-56" />
        <div className="lg:col-span-5 bg-white border border-[#E6EAF0] rounded-[12px] h-56" />
      </div>
    </div>
  );
}
