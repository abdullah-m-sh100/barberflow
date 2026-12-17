import { LONGEST_MIN } from '@/lib/services';

/**
 * Service length on the booking engine's own 5-minute grid. Each cell is a
 * slanted tick, borrowed from the monogram's barber-pole cut.
 */
export default function DurationMeter({ minutes, active = true, className = '' }) {
  const cells = LONGEST_MIN / 5;
  return (
    <span className={`flex items-center gap-[5px] ${className}`} aria-hidden="true">
      {Array.from({ length: cells }, (_, i) => (
        <span
          key={i}
          className={`h-3.5 w-[5px] -skew-x-[28deg] rounded-[1px] transition-colors duration-300 ${
            i < minutes / 5 ? (active ? 'bg-brass' : 'bg-cream/70') : 'bg-white/10'
          }`}
        />
      ))}
    </span>
  );
}
