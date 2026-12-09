export function BrandMark({
  className = 'w-5 h-5',
  inverted = false,
}: {
  className?: string;
  inverted?: boolean;
}) {
  const primary = inverted ? '#F6F5EE' : '#090909';
  return (
    <svg
      viewBox="0 0 22 22"
      fill="none"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect
        x="2"
        y="4.5"
        width="18"
        height="13"
        rx="3.5"
        stroke={primary}
        strokeWidth="1.7"
      />
      <path
        d="M7.2 3V4.5M14.8 3V4.5"
        stroke={primary}
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <rect x="5.2" y="7.8" width="3.1" height="6.4" rx="1" fill="#E9AB32" />
      <rect x="9.45" y="7.8" width="3.1" height="6.4" rx="1" fill={primary} />
      <rect
        x="13.7"
        y="7.8"
        width="3.1"
        height="6.4"
        rx="1"
        fill={primary}
        fillOpacity="0.32"
      />
    </svg>
  );
}
