export function Star({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill="currentColor"
    >
      <path d="M12 1.5l2.9 7.1 7.6.5-5.9 4.9 1.9 7.5L12 17.4l-6.5 4.1 1.9-7.5L1.5 9.1l7.6-.5L12 1.5z" />
    </svg>
  );
}
