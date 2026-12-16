'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Clock } from 'lucide-react';
import { SERVICES } from '@/lib/services';
import { fmtTime, fmtDay, shopDateStr } from '@/lib/time';

// Shown until the API answers (or when it isn't running, e.g. a static demo).
const SAMPLE = {
  haircut: ['16:00', '16:20', '16:45', '17:30', '18:15', '19:00', '19:20', '20:15'],
  haircut_beard: ['16:00', '16:45', '17:30', '19:00', '19:45', '20:15'],
};

const API = process.env.NEXT_PUBLIC_API_URL;
const pad = (n) => String(n).padStart(2, '0');

export default function SlotPreview() {
  const [service, setService] = useState('haircut');
  const [picked, setPicked] = useState(null);
  const [live, setLive] = useState(null);
  const [dateLabel, setDateLabel] = useState('Today');

  useEffect(() => {
    setDateLabel(fmtDay(new Date()));
  }, []);

  useEffect(() => {
    setPicked(null);
    if (!API) return;
    const date = shopDateStr();
    const ctrl = new AbortController();
    fetch(`${API}/availability/slots?service=${service}&date=${date}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => j && setLive((prev) => ({ ...prev, [service]: j.slots.map((s) => fmtTime(s.startAt)) })))
      .catch(() => {});
    return () => ctrl.abort();
  }, [service]);

  const times = useMemo(() => (live?.[service] ?? SAMPLE[service]).slice(0, 8), [live, service]);
  const current = SERVICES.find((s) => s.key === service);

  return (
    <div className="w-full max-w-[360px] rounded-xl border border-line bg-white p-5 shadow-lift sm:max-w-[380px]">
      <div className="flex items-baseline justify-between">
        <p className="font-display text-[1.05rem] font-semibold tracking-tight">Free at the chair</p>
        <p className="text-[0.8rem] text-muted" suppressHydrationWarning>{dateLabel}</p>
      </div>

      <div role="radiogroup" aria-label="Service" className="mt-4 grid grid-cols-2 gap-1 rounded-lg bg-paper p-1">
        {SERVICES.map((s) => {
          const active = s.key === service;
          return (
            <button
              key={s.key}
              role="radio"
              aria-checked={active}
              onClick={() => setService(s.key)}
              className={`rounded-md px-3 py-2 text-left text-[0.82rem] transition-[background-color,box-shadow,color] duration-200 ${
                active ? 'bg-white text-ink shadow-soft' : 'text-muted hover:text-ink'
              }`}
            >
              <span className="block font-medium">{s.name}</span>
              <span className="block text-[0.74rem] opacity-80">{s.durationMin} min</span>
            </button>
          );
        })}
      </div>

      {times.length === 0 && (
        <p className="mt-4 rounded-md border border-dashed border-line px-3 py-5 text-center text-[0.85rem] text-muted">
          The chair is full for today. Tomorrow has room.
        </p>
      )}
      <ul key={service} className="mt-4 grid grid-cols-4 gap-2" aria-label={`Open times for ${current.name}`}>
        {times.map((t, i) => {
          const active = picked === t;
          return (
            <li key={t} className="chip-in" style={{ animationDelay: `${120 + i * 55}ms` }}>
              <button
                onClick={() => setPicked(active ? null : t)}
                aria-pressed={active}
                className={`w-full rounded-md border py-2 text-[0.85rem] font-medium tabular-nums transition-[background-color,border-color,color,transform] duration-150 active:scale-95 ${
                  active
                    ? 'border-copper bg-copper text-white'
                    : 'border-line bg-white text-ink hover:border-ink/30'
                }`}
              >
                {t}
              </button>
            </li>
          );
        })}
      </ul>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
        <p className="flex items-center gap-1.5 text-[0.8rem] text-muted">
          <Clock size={14} strokeWidth={1.75} aria-hidden="true" />
          {picked ? `${picked} – ${endOf(picked, current.durationMin)}` : 'Tap a time'}
        </p>
        <Link
          href={picked ? `/book?service=${service}&time=${picked}` : `/book?service=${service}`}
          className={`rounded-md px-3.5 py-2 text-[0.85rem] font-medium transition-colors duration-200 ${
            picked ? 'bg-ink text-white hover:bg-ink-soft' : 'text-ink hover:bg-paper'
          }`}
        >
          {picked ? `Book ${picked}` : 'More days'}
        </Link>
      </div>
    </div>
  );
}

function endOf(t, mins) {
  const [h, m] = t.split(':').map(Number);
  const total = h * 60 + m + mins;
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
}
