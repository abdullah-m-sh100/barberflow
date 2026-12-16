'use client';
import { useState } from 'react';
import { CalendarPlus, MapPin, Clock } from 'lucide-react';
import { SERVICES } from '@/lib/services';
import { icsHref, SHOP_ADDRESS } from '@/lib/ics';
import { fmtTime, shopDateStr, dateFromStr, SHOP_TZ } from '@/lib/time';

const CANCEL_CUTOFF_MS = 60 * 60 * 1000;

export function whenLabel(startAt) {
  const days = Math.round((dateFromStr(shopDateStr(startAt)) - dateFromStr(shopDateStr())) / 86_400_000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days < 7) return `In ${days} days`;
  return `In ${Math.round(days / 7)} week${days >= 14 ? 's' : ''}`;
}

const part = (d, opts) => new Intl.DateTimeFormat('en-GB', { timeZone: SHOP_TZ, ...opts }).format(new Date(d));

/**
 * The next visit, drawn as an appointment card: a date stub on the left,
 * the details on the right, separated by a perforation line.
 */
export default function NextVisit({ booking, onCancel, compact = false }) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const service = SERVICES.find((s) => s.key === booking.service);
  const canCancel = new Date(booking.startAt).getTime() - Date.now() > CANCEL_CUTOFF_MS;
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SHOP_ADDRESS)}`;

  async function cancel() {
    setBusy(true);
    const ok = await onCancel(booking);
    setBusy(false);
    if (!ok) setConfirming(false);
  }

  return (
    <article className="overflow-hidden rounded-xl border border-line bg-white shadow-soft">
      <div className="flex flex-col sm:flex-row">
        {/* Date stub */}
        <div
          className={`flex shrink-0 items-center gap-4 bg-ink px-6 py-5 text-paper sm:w-44 sm:flex-col sm:items-start sm:justify-between sm:gap-0 sm:py-6 ${
            compact ? '' : 'sm:min-h-[220px]'
          }`}
        >
          <p className="text-[0.85rem] font-medium text-copper">{whenLabel(booking.startAt)}</p>
          <div className="flex items-baseline gap-2 sm:block">
            <p className="font-display text-[2.6rem] font-bold leading-none tabular-nums sm:text-[3.6rem]">
              {part(booking.startAt, { day: 'numeric' })}
            </p>
            <p className="whitespace-nowrap text-[0.95rem] text-paper/70 sm:mt-1 sm:whitespace-normal">
              {part(booking.startAt, { weekday: 'long' })}
              <span className="sm:hidden"> {part(booking.startAt, { month: 'short' })}</span>
              <span className="hidden sm:inline">, {part(booking.startAt, { month: 'long' })}</span>
            </p>
          </div>
        </div>

        {/* Perforation */}
        <div className="relative h-px border-t border-dashed border-line sm:h-auto sm:w-px sm:border-l sm:border-t-0" aria-hidden="true" />

        {/* Details */}
        <div className="flex flex-1 flex-col p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-display text-[2rem] font-semibold leading-none tracking-tight tabular-nums">
                {fmtTime(booking.startAt)}
                <span className="ml-2 text-[1.1rem] font-medium text-muted">to {fmtTime(booking.endAt)}</span>
              </p>
              <p className="mt-2.5 text-[1rem]">{service?.name}</p>
            </div>
            <p className="shrink-0 font-display text-xl font-semibold tabular-nums">{booking.price} JOD</p>
          </div>

          <ul className="mt-5 space-y-2 text-[0.9rem] text-muted">
            <li className="flex items-center gap-2.5"><Clock size={16} strokeWidth={1.75} aria-hidden="true" />{booking.durationMin} minutes in the chair, pay at the shop</li>
            <li className="flex items-center gap-2.5">
              <MapPin size={16} strokeWidth={1.75} aria-hidden="true" />
              <a href={maps} target="_blank" rel="noreferrer" className="underline decoration-line underline-offset-4 hover:text-ink hover:decoration-ink">{SHOP_ADDRESS}</a>
            </li>
          </ul>

          <div className="mt-auto pt-6">
            {confirming ? (
              <div className="chip-in flex flex-col gap-3 rounded-lg border border-red-200 bg-red-50/60 p-3.5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[0.9rem] text-red-800">Cancel this booking? The time goes back to other clients.</p>
                <div className="flex shrink-0 gap-2">
                  <button onClick={() => setConfirming(false)} disabled={busy} className="h-9 rounded-md border border-line bg-white px-3.5 text-[0.88rem] font-medium transition-colors hover:border-ink/25">
                    Keep it
                  </button>
                  <button onClick={cancel} disabled={busy} className="h-9 rounded-md bg-red-600 px-3.5 text-[0.88rem] font-medium text-white transition-colors hover:bg-red-700 disabled:opacity-60">
                    {busy ? 'Cancelling…' : 'Cancel booking'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={icsHref(booking)}
                  download="barberflow-booking.ics"
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-line px-3.5 text-[0.9rem] font-medium transition-colors hover:border-ink/25"
                >
                  <CalendarPlus size={17} strokeWidth={1.75} aria-hidden="true" /> Add to calendar
                </a>
                {canCancel ? (
                  <button
                    onClick={() => setConfirming(true)}
                    className="ml-auto h-10 rounded-lg px-3.5 text-[0.9rem] font-medium text-red-700 transition-colors hover:bg-red-50"
                  >
                    Cancel booking
                  </button>
                ) : (
                  <p className="ml-auto text-[0.83rem] text-muted">Less than an hour to go. To cancel, call the shop.</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
