'use client';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useSession } from '@/lib/session';
import { fmtTime } from '@/lib/time';
import { useI18n } from '@/lib/i18n/I18nProvider';
import Button from '../ui/Button';
import Notice from '../ui/Notice';
import Skeleton from '../ui/Skeleton';
import Mark from '../brand/Mark';
import NextVisit from './NextVisit';

const STATUS_CLS = {
  confirmed: 'text-cream/80 border-line',
  completed: 'text-success border-success/30',
  cancelled: 'text-muted border-line border-dashed',
  no_show: 'text-danger border-danger/30',
};

function Loading() {
  return (
    <div className="mt-10 space-y-4">
      <Skeleton className="h-[232px] rounded-lg" />
      <Skeleton className="h-16" />
    </div>
  );
}

export default function MyBookings() {
  const { t, fmt, serverMsg } = useI18n();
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
      setNotice(t('mine.cancelled', { time: fmtTime(b.startAt), day: fmt.day(b.startAt) }));
      await load();
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    }
  }

  if (!ready || !session) return <Loading />;
  const [next, ...later] = upcoming ?? [];

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[2.5rem] font-[450] leading-[1.1] sm:text-[3.25rem]">{t('mine.title')}</h1>
          <p className="mt-3 text-[1rem] text-muted">{t('mine.signedInAs', { email: '' })}<span dir="ltr">{session.user.email}</span></p>
        </div>
        {next && <Button href="/book" variant="secondary">{t('mine.another')}</Button>}
      </div>

      {notice && <Notice tone="success" className="mt-8 animate-rise">{notice}</Notice>}
      {error && <Notice tone="error" className="mt-8">{serverMsg(error)}</Notice>}

      {upcoming === null ? (
        <Loading />
      ) : (
        <>
          <section className="mt-12" aria-labelledby="next-h">
            <h2 id="next-h" className="mb-4 text-[0.95rem] font-medium text-muted">{t('mine.next')}</h2>
            {next ? (
              <NextVisit key={next._id} booking={next} onCancel={cancel} />
            ) : (
              <div className="rounded-lg border border-dashed border-line px-6 py-14 text-center">
                <Mark size={36} color="var(--color-brass)" className="mx-auto opacity-80" />
                <p className="mt-6 font-display text-[1.75rem]">{t('mine.emptyTitle')}</p>
                <p className="mx-auto mt-2 max-w-sm text-[0.95rem] text-muted">{t('mine.emptyBody')}</p>
                <Button href="/book" className="mt-7">{t('mine.emptyCta')}</Button>
              </div>
            )}
          </section>

          {later.length > 0 && (
            <section className="mt-12" aria-labelledby="later-h">
              <h2 id="later-h" className="mb-4 text-[0.95rem] font-medium text-muted">{t('mine.also')}</h2>
              <div className="space-y-4">{later.map((b) => <NextVisit key={b._id} booking={b} onCancel={cancel} compact />)}</div>
            </section>
          )}

          {past?.length > 0 && (
            <section className="mt-16" aria-labelledby="past-h">
              <h2 id="past-h" className="mb-2 text-[0.95rem] font-medium text-muted">{t('mine.history')}</h2>
              <ul className="divide-y divide-line border-y border-line">
                {past.map((b) => (
                  <li key={b._id} className="flex items-center justify-between gap-4 py-4">
                    <div className="min-w-0">
                      <p className={`truncate font-medium ${b.status === 'cancelled' ? 'text-muted' : ''}`}>{t(`services.${b.service}.name`)}</p>
                      <p className="mt-0.5 text-[0.88rem] text-muted">{fmt.day(b.startAt)} · <span dir="ltr" className="tnum">{fmtTime(b.startAt)}</span></p>
                    </div>
                    <span className={`shrink-0 rounded-sm border px-2.5 py-1 text-[0.8rem] font-medium ${STATUS_CLS[b.status] ?? STATUS_CLS.confirmed}`}>
                      {t(`mine.status.${b.status}`)}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </>
  );
}
