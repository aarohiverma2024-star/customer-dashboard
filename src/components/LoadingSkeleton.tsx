export function LoadingSkeleton() {
  return (
    <div
      className="space-y-8 animate-pulse"
      aria-busy="true"
      aria-label="Loading battery telemetry"
    >
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <div className="h-3 w-36 bg-[#EEF2F6]" />
          <div className="h-6 w-44 bg-[#EEF2F6]" />
        </div>
        <div className="h-4 w-20 bg-[#EEF2F6]" />
      </div>

      <div className="space-y-4">
        <div className="h-16 w-32 bg-[#EEF2F6]" />
        <div className="h-2 w-full bg-[#EEF2F6]" />
      </div>

      <div className="border-y border-[#E6EAF0] py-4 grid grid-cols-2 gap-8">
        <div className="space-y-2">
          <div className="h-3 w-24 bg-[#EEF2F6]" />
          <div className="h-7 w-20 bg-[#EEF2F6]" />
        </div>
        <div className="space-y-2">
          <div className="h-3 w-16 bg-[#EEF2F6]" />
          <div className="h-7 w-20 bg-[#EEF2F6]" />
        </div>
      </div>

      <div className="h-52 w-full bg-[#F8FAFC] border border-[#E6EAF0]" />
    </div>
  );
}
