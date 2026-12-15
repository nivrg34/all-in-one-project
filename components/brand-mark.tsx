export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      viewBox="0 0 64 64"
    >
      <rect width="64" height="64" rx="18" fill="var(--accent-button)" />
      <path d="M15 16h9v13h16V16h9v32h-9V37H24v11h-9z" fill="white" />
      <circle cx="49" cy="48" r="5" fill="var(--logo-highlight)" />
    </svg>
  );
}
