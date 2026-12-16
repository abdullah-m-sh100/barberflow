'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Check, Clock } from 'lucide-react';
import { SERVICES } from '@/lib/services';
import { api } from '@/lib/api';
import { shopDateStr, fmtTime, dateFromStr } from '@/lib/time';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { buttonClass } from '../ui/Button';

const addMin = (t, mins) => {
  const [h, m] = t.split(':').map(Number);
  const x = h * 60 + m + mins;
  return `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`;
};

/** Today's real openings, right in the hero: the product in one glance. */
export default function SlotPreview() {
  const { t, fmt } = useI18n();
  const [service, setService] = useState('haircut');
  const [picked, setPicked] = useState(null);
  const [times, setTimes] = useState({});
  
  useEffect(() => {
    setPicked(null);
    if (times[service]) return;
    const ctrl = new AbortController();
    // Today if the chair is still free, otherwise the next open day.
    (async () => {
      const { days } = await api(`/availability/days?service=${service}&days=7`, { signal: ctrl.signal });
      const day = days.find((d) => d.available);
      if (!day) return { date: null, list: [] };
      const { slots } = await api(`/availability/slots?service=${service}&date=${day.date}`, { signal: ctrl.signal });
      return { date: day.date, list: slots.map((x) => fmtTime(x.startAt)).slice(0, 8) };
    })()
      .then((r) => setTimes((p) => ({ ...p, [service]: r })))
      .catch((e) => e.name !== 'AbortError' && setTimes((p) => ({ ...p, [service]: { date: null, list: [] } })));
    return () => ctrl.abort();
  }, [service, times]);

  const entry = times[service];
  const list = entry?.list;
  const isToday = entry?.date === shopDateStr();
  const label = entry?.date ? (isToday ? t('home.slotToday') : fmt.day(dateFromStr(entry.date))) : '';
  const current = SERVICES.find((s) => s.key === service);

  return (
    <div className="w-full rounded-lg border border-line bg-surface/95 p-5 shadow-float backdrop-blur-sm sm:p-6">
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-display text-[1.25rem]">{t('home.slotTitle')}</p>
        <p className="text-[0.8rem] text-muted">{label}</p>
      </div>

      <div role="radiogroup" aria-label={t('book.stepService')} className="mt-4 grid grid-cols-2 gap-1 rounded-sm border border-line p-1">
        {SERVICES.map((s) => {
          const active = s.key === service;
          return (
            <button
              key={s.key}
              role="radio"
              aria-checked={active}
              onClick={() => setService(s.key)}
              className={`rounded-[3px] px-3 py-2 text-start text-[0.82rem] transition-colors duration-200 ${active ? 'bg-raised text-cream' : 'text-muted hover:text-cream'}`}
            >
              <span className="block font-medium">{t(`services.${s.key}.name`)}</span>
              <span className="block text-[0.75rem] text-muted tnum">{t('units.min', { n: s.durationMin })}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 min-h-[92px]">
        {!list ? (
          <div className="grid grid-cols-4 gap-2">{Array.from({ length: 8 }, (_, i) => <div key={i} className="h-10 animate-pulse rounded-sm bg-white/[0.05]" />)}</div>
        ) : list.length === 0 ? (
          <p className="rounded-sm border border-dashed border-line px-3 py-6 text-center text-[0.85rem] text-muted">{t('home.slotFull')}</p>
        ) : (
          <ul key={service} className="grid grid-cols-4 gap-2" aria-label={t('book.stepTime')}>
            {list.map((time, i) => {
              const active = picked === time;
              return (
                <li key={time} className="animate-rise" style={{ animationDelay: `${80 + i * 45}ms` }}>
                  <button
                    onClick={() => setPicked(active ? null : time)}
                    aria-pressed={active}
                    dir="ltr"
                    className={`relative h-10 w-full rounded-sm border text-[0.875rem] font-medium tnum transition-[background-color,border-color,color] duration-150 ${
                      active ? 'border-brass bg-brass text-charcoal' : 'border-line text-cream hover:border-control'
                    }`}
                  >
                    {time}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
        <p className="flex items-center gap-2 text-[0.82rem] text-muted">
          {picked ? <Check size={15} className="text-brass" aria-hidden="true" /> : <Clock size={15} strokeWidth={1.75} aria-hidden="true" />}
          <span dir="ltr" className="tnum">{picked ? `${picked} – ${addMin(picked, current.durationMin)}` : ''}</span>
          {!picked && t('home.slotTap')}
        </p>
        <Link
          href={picked ? `/book?service=${service}&date=${entry.date}&time=${picked}` : `/book?service=${service}`}
          className={picked ? buttonClass('primary', 'sm') : buttonClass('quiet', 'sm')}
        >
          {picked ? t('home.slotBook', { time: picked }) : t('home.slotMore')}
        </Link>
      </div>
    </div>
  );
}
