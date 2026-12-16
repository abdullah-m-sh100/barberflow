// Wordmark with a small mark: two blades crossing, drawn as a single stroke.
export default function Logo({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2 font-display text-[1.15rem] font-bold tracking-[-0.02em] ${className}`}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="1" y="1" width="22" height="22" rx="6" fill="currentColor" />
        <path d="M7 7l10 10M17 7L7 17" stroke="#c97b3d" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
      BarberFlow
    </span>
  );
}
