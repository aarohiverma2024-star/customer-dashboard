export function BrandMark({
  className = 'w-5 h-5',
  inverted = false,
}: {
  className?: string;
  inverted?: boolean;
}) {
  const primary = inverted ? '#FFFFFF' : '#0B1220';
  return (
    <svg
      viewBox="0 0 22 22"
      fill="none"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Precision battery enclosure frame + active terminal cell */}
      <rect
        x="2"
        y="4.5"
        width="18"
        height="13"
        rx="2"
        stroke={primary}
        strokeWidth="1.75"
      />
      <path d="M7 3V4.5M15 3V4.5" stroke={primary} strokeWidth="1.75" strokeLinecap="round" />
      <rect x="5" y="7.5" width="3.2" height="7" rx="0.6" fill="#3B82F6" />
      <rect x="9.4" y="7.5" width="3.2" height="7" rx="0.6" fill={primary} />
      <rect x="13.8" y="7.5" width="3.2" height="7" rx="0.6" fill={primary} fillOpacity="0.35" />
    </svg>
  );
}
