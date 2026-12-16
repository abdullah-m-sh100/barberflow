import Link from 'next/link';
import { Check, CalendarPlus } from 'lucide-react';
import { fmtDay, fmtTime } from '@/lib/time';
import { SERVICES } from '@/lib/services';
import { icsHref } from '@/lib/ics';

export default function Success({ booking, email, onAnother }) {
  const service = SERVICES.find((s) => s.key === booking.service);
  const rows = [
    ['Service', `${service.name}, ${booking.durationMin} min`],
    ['Day', fmtDay(booking.startAt)],
    ['Time', `${fmtTime(booking.startAt)} – ${fmtTime(booking.endAt)}`],
    ['Price', `${booking.price} JOD, paid at the shop`],
  ];
  return (
    <div className="mx-auto max-w-lg pt-6 text-center sm:pt-12">
      <span className="chip-in mx-auto grid size-14 place-items-center rounded-full bg-copper text-white">
        <Check size={28} strokeWidth={2.25} aria-hidden="true" />
      </span>
      <h1 className="mt-6 font-display text-4xl font-bold tracking-[-0.03em] sm:text-5xl">You're booked.</h1>
      <p className="mt-3 text-[1.02rem] text-muted">A confirmation is on its way to {email}.</p>

      <dl className="mt-9 divide-y divide-line rounded-xl border border-line bg-white text-left shadow-soft">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-baseline justify-between gap-4 px-5 py-4">
            <dt className="text-[0.9rem] text-muted">{k}</dt>
            <dd className="text-right font-medium tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <a
          href={icsHref(booking)}
          download="barberflow-booking.ics"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-line bg-white px-5 font-medium transition-colors hover:border-ink/25"
        >
          <CalendarPlus size={18} strokeWidth={1.75} aria-hidden="true" /> Add to calendar
        </a>
        <Link href="/bookings" className="inline-flex h-11 items-center justify-center rounded-lg bg-ink px-5 font-medium text-white transition-colors hover:bg-ink-soft">
          Go to my bookings
        </Link>
      </div>
      <button onClick={onAnother} className="mt-6 text-[0.9rem] text-muted underline decoration-line underline-offset-4 hover:text-ink">
        Book another time
      </button>
    </div>
  );
}
