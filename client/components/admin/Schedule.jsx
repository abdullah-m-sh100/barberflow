'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { api } from '@/lib/api';
import { fmtTime, minutesOfDay, shopDateStr, dateFromStr } from '@/lib/time';
import { addDays, weekDates, weekStartOf, shiftsFor, toMin } from '@/lib/week';
import { useI18n } from '@/lib/i18n/I18nProvider';
import Notice from '../ui/Notice';
import Skeleton from '../ui/Skeleton';
import StatCards from './StatCards';
import BookingDrawer, { StatusBadge } from './BookingDrawer';

const PX = 1.4; // pixels per minute on the timeline

const BLOCK = {
  confirmed: 'border-brass bg-brass/[0.14] hover:bg-brass/[0.22]',
  completed: 'border-success/70 bg-success/[0.10] hover:bg-success/[0.16]',
  no_show: 'border-danger/70 bg-danger/[0.10] hover:bg-danger/[0.16]',
};

export default function Schedule({ availability }) {
  const { t, fmt, locale, serverMsg } = useI18n();
  const today = shopDateStr();
  const [weekStart, setWeekStart] = useState(() => weekStartOf(today));
  const [bookings, setBookings] = useState(null);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(null);
  const [pickedDay, setMobileDay] = useState(today);
  const [nowMin, setNowMin] = useState(() => minutesOfDay(new Date()));

  const dates = useMemo(() => weekDates(weekStart), [weekStart]);
  // Selected day on phones; falls back when the week changes.
  const mobileDay = dates.includes(pickedDay) ? pickedDay : dates.includes(today) ? today : dates[0];

  const load = useCallback(async (signal) => {
    setError('');
    try {
      const [b, s] = await Promise.all([
        api(`/admin/bookings?weekStart=${weekStart}`, { signal }),
        api(`/admin/stats?weekStart=${weekStart}`, { signal }),
      ]);
      setBookings(b.bookings);
      setStats(s);
    } catch (e) {
      if (e.name !== 'AbortError') setError(e.message);
    }
  }, [weekStart]);

  useEffect(() => {
    const ctrl = new AbortController();
    setBookings(null);
    setStats(null);
    load(ctrl.signal);
    return () => ctrl.abort();
  }, [load]);

  useEffect(() => {
    const id = setInterval(() => setNowMin(minutesOfDay(new Date())), 60_000);
    return () => clearInterval(id);
  }, []);

  async function setStatus(b, status) {
    await api(`/admin/bookings/${b._id}/status`, { method: 'PATCH', body: { status } });
    await load();
  }

  // Timeline range: earliest opening to latest closing across the week.
  const range = useMemo(() => {
    let lo = 24 * 60, hi = 0;
    for (const d of dates) for (const s of shiftsFor(d, availability) ?? []) { lo = Math.min(lo, toMin(s.start)); hi = Math.max(hi, toMin(s.end)); }
    if (lo >= hi) return [9 * 60, 21 * 60];
    return [Math.floor(lo / 60) * 60, Math.ceil(hi / 60) * 60];
  }, [dates, availability]);

  const byDay = useMemo(() => {
    const m = Object.fromEntries(dates.map((d) => [d, []]));
    for (const b of bookings ?? []) if (b.status !== 'cancelled') m[shopDateStr(b.startAt)]?.push(b);
    return m;
  }, [bookings, dates]);

  const hours = [];
  for (let h = range[0]; h <= range[1]; h += 60) hours.push(h);
  const height = (range[1] - range[0]) * PX;
  const Prev = locale === 'ar' ? ChevronRight : ChevronLeft;
  const Next = locale === 'ar' ? ChevronLeft : ChevronRight;
  const isThisWeek = dates.includes(today);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-[1.75rem] leading-tight">{t('admin.week', { date: `${fmt.dayNum(dateFromStr(dates[0]))} ${fmt.month(dateFromStr(dates[0]))}` })}</h2>
        <div className="flex items-center gap-1">
          <button onClick={() => setWeekStart(addDays(weekStart, -7))} aria-label={t('admin.prev')} className="grid size-10 place-items-center rounded-sm border border-line text-cream/80 hover:border-control hover:text-cream"><Prev size={18} /></button>
          <button onClick={() => setWeekStart(weekStartOf(today))} disabled={isThisWeek} className="h-10 rounded-sm border border-line px-4 text-[0.88rem] text-cream/80 hover:border-control hover:text-cream disabled:opacity-40">{t('admin.thisWeek')}</button>
          <button onClick={() => setWeekStart(addDays(weekStart, 7))} aria-label={t('admin.next')} className="grid size-10 place-items-center rounded-sm border border-line text-cream/80 hover:border-control hover:text-cream"><Next size={18} /></button>
        </div>
      </div>

      <StatCards stats={stats} />
      {error && <Notice tone="error">{serverMsg(error)}</Notice>}

      {/* Phones and tablets: one day at a time. */}
      <div className="lg:hidden">
        <div role="tablist" className="-mx-5 flex gap-1.5 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0">
          {dates.map((d) => {
            const active = d === mobileDay;
            const closed = (shiftsFor(d, availability) ?? []).length === 0;
            return (
              <button key={d} role="tab" aria-selected={active} onClick={() => setMobileDay(d)}
                className={`flex w-[58px] shrink-0 flex-col items-center rounded-md border py-2 transition-colors ${active ? 'border-brass bg-brass/[0.08] text-brass' : 'border-line text-cream/80'} ${closed ? 'opacity-50' : ''}`}>
                <span className="text-[0.72rem]">{fmt.weekdayShort(dateFromStr(d))}</span>
                <span className="font-display text-[1.35rem] leading-tight tnum">{fmt.dayNum(dateFromStr(d))}</span>
                <span className="text-[0.68rem] text-muted tnum">{bookings ? byDay[d].length : '·'}</span>
              </button>
            );
          })}
        </div>
        <div className="mt-4">
          {!bookings ? <Skeleton className="h-48 rounded-lg" /> : byDay[mobileDay].length === 0 ? (
            <p className="rounded-lg border border-dashed border-line px-4 py-10 text-center text-muted">
              {(shiftsFor(mobileDay, availability) ?? []).length === 0 ? t('admin.closedDay') : t('admin.empty')}
            </p>
          ) : (
            <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
              {byDay[mobileDay].map((b) => (
                <li key={b._id}>
                  <button onClick={() => setOpen(b)} className="flex w-full items-center gap-4 px-4 py-3.5 text-start hover:bg-white/[0.03]">
                    <span className="w-14 shrink-0 font-display text-[1.15rem] tnum" dir="ltr">{fmtTime(b.startAt)}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{b.user?.name}</span>
                      <span className="block truncate text-[0.82rem] text-muted">{t(`services.${b.service}.name`)} · {t('units.min', { n: b.durationMin })}</span>
                    </span>
                    <StatusBadge status={b.status} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Desktop: the whole week as a timeline. */}
      <div className="hidden overflow-hidden rounded-lg border border-line bg-bg-deep lg:block">
        <div className="grid grid-cols-[56px_repeat(7,minmax(0,1fr))] border-b border-line bg-surface">
          <div />
          {dates.map((d) => (
            <div key={d} className={`border-s border-line px-3 py-3 ${d === today ? 'text-brass' : ''}`}>
              <p className="text-[0.78rem] text-muted">{fmt.weekdayShort(dateFromStr(d))}</p>
              <p className="flex items-baseline justify-between font-display text-[1.4rem] leading-tight tnum">
                {fmt.dayNum(dateFromStr(d))}
                <span className="font-sans text-[0.72rem] text-subtle">{bookings ? byDay[d].length : ''}</span>
              </p>
            </div>
          ))}
        </div>
        <div className="max-h-[70vh] overflow-y-auto">
          <div className="relative grid grid-cols-[56px_repeat(7,minmax(0,1fr))]" style={{ height }}>
            <div className="relative">
              {hours.map((h) => (
                <span key={h} dir="ltr" className={`absolute end-2 text-[0.72rem] text-subtle tnum ${h === range[0] ? "translate-y-1" : "-translate-y-1/2"}`} style={{ top: (h - range[0]) * PX }}>
                  {String(h / 60).padStart(2, '0')}:00
                </span>
              ))}
            </div>
            {dates.map((d) => {
              const shifts = shiftsFor(d, availability) ?? [];
              return (
                <div key={d} className={`relative border-s border-line ${shifts.length ? '' : 'bf-stripes-faint'}`}>
                  {hours.map((h) => <div key={h} className="absolute inset-x-0 border-t border-line/50" style={{ top: (h - range[0]) * PX }} />)}
                  {shifts.map((s) => (
                    <div key={s.start} className="absolute inset-x-0 bg-surface/70" style={{ top: (toMin(s.start) - range[0]) * PX, height: (toMin(s.end) - toMin(s.start)) * PX }} />
                  ))}
                  {!shifts.length && <p className="absolute inset-x-0 top-6 text-center text-[0.8rem] text-subtle">{t('admin.closedDay')}</p>}
                  {d === today && nowMin >= range[0] && nowMin <= range[1] && (
                    <div className="absolute inset-x-0 z-10 h-px bg-brass" style={{ top: (nowMin - range[0]) * PX }}>
                      <span className="absolute -start-1 -top-1 size-2 rounded-full bg-brass" />
                    </div>
                  )}
                  {!bookings ? null : byDay[d].map((b) => {
                    const top = (minutesOfDay(b.startAt) - range[0]) * PX;
                    return (
                      <button
                        key={b._id}
                        onClick={() => setOpen(b)}
                        className={`absolute inset-x-1 overflow-hidden rounded-[3px] border-s-2 px-1.5 text-start text-[0.72rem] leading-tight transition-colors ${BLOCK[b.status]}`}
                        style={{ top: top + 1, height: b.durationMin * PX - 2 }}
                        title={`${fmtTime(b.startAt)} ${b.user?.name ?? ''}`}
                      >
                        <span className="flex items-center gap-1.5 pt-[3px]">
                          <span dir="ltr" className="shrink-0 font-semibold tnum">{fmtTime(b.startAt)}</span>
                          <span className="truncate text-cream/80">{b.user?.name?.split(' ')[0]}</span>
                        </span>
                        {b.durationMin >= 30 && <span className="block truncate pt-0.5 text-cream/55">{t(`services.${b.service}.name`)}</span>}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <BookingDrawer booking={open} onClose={() => setOpen(null)} onStatus={setStatus} />
    </div>
  );
}
