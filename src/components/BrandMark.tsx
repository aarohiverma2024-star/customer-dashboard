export function BrandMark({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <div
      className={`rounded-lg bg-[#0B1220] flex items-center justify-center shrink-0 ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="w-[15px] h-[15px]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect x="3" y="6" width="4" height="12" rx="1" fill="#3B82F6" />
        <rect x="9.5" y="4" width="4" height="16" rx="1" fill="#FFFFFF" />
        <rect x="16" y="8" width="4" height="10" rx="1" fill="#94A3B8" />
      </svg>
    </div>
  );
}
