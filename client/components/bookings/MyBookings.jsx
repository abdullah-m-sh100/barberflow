'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useSession } from '@/lib/session';
import { SERVICES } from '@/lib/services';
import { fmtDay, fmtTime } from '@/lib/time';
import NextVisit from './NextVisit';

const STATUS = {
  confirmed: { label: 'Visited', cls: 'text-ink-soft bg-paper' },
  completed: { label: 'Visited', cls: 'text-ink-soft bg-paper' },
  cancelled: { label: 'Cancelled', cls: 'text-muted bg-transparent border border-line' },
  no_show: { label: 'Missed', cls: 'text-red-700 bg-red-50' },
};

function Skeleton() {
  return (
    <div className="mt-10 space-y-4">
      <div className="h-[220px] animate-pulse rounded-xl bg-line/60" />
      <div className="h-16 animate-pulse rounded-lg bg-line/50" />
    </div>
  );
}

export default function MyBookings() {
  const router = useRouter();
  const { session, ready } = useSession();
  const [upcoming, setUpcoming] = useState(null);
  const [past, setPast] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (ready && !session) router.replace('/login?next=/bookings');
  }, [ready, session, router]);

  const load = useCallback(async () => {
    try {
      const [u, p] = await Promise.all([api('/bookings/me?scope=upcoming'), api('/bookings/me?scope=past')]);
      setUpcoming(u.bookings);
      setPast(p.bookings);
      setError('');
    } catch (e) {
      setError(e.message);
    }
  }, []);

  useEffect(() => { if (session) load(); }, [session, load]);

  async function cancel(b) {
    try {
      await api(`/bookings/${b._id}/cancel`, { method: 'PATCH' });
      setNotice(`Cancelled ${fmtTime(b.startAt)} on ${fmtDay(b.startAt)}. A confirmation email is on its way.`);
      await load();
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    }
  }

  if (!ready || !session) return <Skeleton />;
  const [next, ...later] = upcoming ?? [];

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-bold tracking-[-0.03em] sm:text-5xl">My bookings</h1>
          <p className="mt-3 text-[1.02rem] text-muted">Signed in as {session.user.email}</p>
        </div>
        {next && (
          <Link href="/book" className="rounded-lg border border-line bg-white px-4 py-2.5 text-[0.9rem] font-medium transition-colors hover:border-ink/25">
            Book another
          </Link>
        )}
      </div>

      {notice && (
        <p role="status" className="chip-in mt-8 rounded-lg border border-line bg-white px-4 py-3 text-[0.92rem] text-ink-soft">{notice}</p>
      )}
      {error && (
        <p role="alert" className="mt-8 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-[0.92rem] text-red-700">{error}</p>
      )}

      {upcoming === null ? (
        <Skeleton />
      ) : (
        <>
          <section className="mt-10" aria-labelledby="next-h">
            <h2 id="next-h" className="mb-4 text-[0.95rem] font-medium text-muted">Your next visit</h2>
            {next ? (
              <NextVisit key={next._id} booking={next} onCancel={cancel} />
            ) : (
              <div className="rounded-xl border border-dashed border-line px-6 py-12 text-center">
                <p className="font-display text-2xl font-semibold tracking-tight">Nothing booked yet</p>
                <p className="mx-auto mt-2 max-w-sm text-[0.95rem] text-muted">Pick a service and a free time. It takes about as long as reading this.</p>
                <Link
                  href="/book"
                  className="mt-6 inline-flex h-11 items-center rounded-lg bg-copper px-5 font-medium text-white transition-colors hover:bg-copper-deep"
                >
                  Book a time
                </Link>
              </div>
            )}
          </section>

          {later.length > 0 && (
            <section className="mt-10" aria-labelledby="later-h">
              <h2 id="later-h" className="mb-4 text-[0.95rem] font-medium text-muted">Also booked</h2>
              <div className="space-y-4">
                {later.map((b) => <NextVisit key={b._id} booking={b} onCancel={cancel} compact />)}
              </div>
            </section>
          )}

          {past?.length > 0 && (
            <section className="mt-14" aria-labelledby="past-h">
              <h2 id="past-h" className="mb-2 text-[0.95rem] font-medium text-muted">History</h2>
              <ul className="divide-y divide-line border-y border-line">
                {past.map((b) => {
                  const s = STATUS[b.status] ?? STATUS.confirmed;
                  const service = SERVICES.find((x) => x.key === b.service);
                  return (
                    <li key={b._id} className="flex items-center justify-between gap-4 py-4">
                      <div className="min-w-0">
                        <p className={`truncate font-medium ${b.status === 'cancelled' ? 'text-muted' : ''}`}>{service?.name}</p>
                        <p className="mt-0.5 text-[0.88rem] tabular-nums text-muted">{fmtDay(b.startAt)}, {fmtTime(b.startAt)}</p>
                      </div>
                      <span className={`shrink-0 rounded-md px-2.5 py-1 text-[0.8rem] font-medium ${s.cls}`}>{s.label}</span>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </>
      )}
    </>
  );
}
