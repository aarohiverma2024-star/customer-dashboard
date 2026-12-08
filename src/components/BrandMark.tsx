export function BrandMark({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M2.5 3.5H7.5V16.5H2.5V3.5Z"
        fill="#0B1220"
      />
      <path
        d="M9.5 3.5H12.5V16.5H9.5V3.5Z"
        fill="#3B82F6"
      />
      <path
        d="M14.5 7.5H17.5V16.5H14.5V7.5Z"
        fill="#0B1220"
      />
    </svg>
  );
}
