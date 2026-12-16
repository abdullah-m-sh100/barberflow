export default function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-sm bg-white/[0.05] ${className}`} aria-hidden="true" />;
}
