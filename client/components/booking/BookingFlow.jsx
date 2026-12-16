'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Clock, CalendarDays, Scissors } from 'lucide-react';
import { api } from '@/lib/api';
import { useSession } from '@/lib/session';
import { SERVICES } from '@/lib/services';
import { fmtDay, fmtTime, shopDateStr, dateFromStr } from '@/lib/time';
import Step from './Step';
import ServicePicker from './ServicePicker';
import DayPicker from './DayPicker';
import TimePicker from './TimePicker';
import AuthDialog from './AuthDialog';
import Success from './Success';

const monthsLabel = (days) => {
  if (!days?.length) return '';
  const f = (s) => dateFromStr(s).toLocaleDateString('en-GB', { month: 'long', timeZone: 'UTC' });
  const a = f(days[0].date);
  const b = f(days[days.length - 1].date);
  return a === b ? a : `${a} – ${b}`;
};

export default function BookingFlow() {
  const params = useSearchParams();
  const router = useRouter();
  const { session } = useSession();

  const initialService = SERVICES.some((s) => s.key === params.get('service')) ? params.get('service') : 'haircut';
  // "HH:mm" today, from the landing page card. Read once: the URL is rewritten below.
  const wantedTime = useRef(params.get('time')).current;

  const [service, setService] = useState(initialService);
  const [days, setDays] = useState(null);
  const [date, setDate] = useState(null);
  const [slots, setSlots] = useState(null);
  const [slot, setSlot] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [booked, setBooked] = useState(null);
  const todayStr = useMemo(() => shopDateStr(), []);
  const timeRef = useRef(null);
  const consumedWanted = useRef(false);

  const current = SERVICES.find((s) => s.key === service);

  // Keep the URL shareable and in sync with the chosen service.
  useEffect(() => {
    router.replace(`/book?service=${service}`, { scroll: false });
  }, [service, router]);

  // 1) Days for this service.
  useEffect(() => {
    const ctrl = new AbortController();
    setDays(null);
    setError('');
    api(`/availability/days?service=${service}&days=14`, { signal: ctrl.signal })
      .then(({ days }) => {
        setDays(days);
        setDate((prev) => {
          if (prev && days.some((d) => d.date === prev && d.available)) return prev;
          if (wantedTime && !consumedWanted.current && days[0]?.date === todayStr && days[0].available) return todayStr;
          return days.find((d) => d.available)?.date ?? null;
        });
      })
      .catch((e) => e.name !== 'AbortError' && setError(e.message));
    return () => ctrl.abort();
  }, [service, todayStr, wantedTime]);

  // 2) Times for the chosen day.
  const loadSlots = useCallback(
    (signal) => {
      if (!date) return Promise.resolve();
      setSlots(null);
      return api(`/availability/slots?service=${service}&date=${date}`, { signal })
        .then(({ slots }) => {
          setSlots(slots);
          setSlot((prev) => {
            if (prev && slots.some((s) => s.startAt === prev)) return prev;
            if (wantedTime && !consumedWanted.current && date === todayStr) {
              consumedWanted.current = true;
              return slots.find((s) => fmtTime(s.startAt) === wantedTime)?.startAt ?? null;
            }
            return null;
          });
        })
        .catch((e) => e.name !== 'AbortError' && setError(e.message));
    },
    [date, service, todayStr, wantedTime]
  );

  useEffect(() => {
    const ctrl = new AbortController();
    loadSlots(ctrl.signal);
    return () => ctrl.abort();
  }, [loadSlots]);

  const pickDate = (d) => {
    setDate(d);
    setSlot(null);
    setError('');
    // On phones the times sit below the fold; bring them up.
    if (window.matchMedia('(max-width: 1023px)').matches) {
      requestAnimationFrame(() => timeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    }
  };

  const chosen = slots?.find((s) => s.startAt === slot);

  async function confirm(justSignedIn = false) {
    if (!chosen) return;
    if (!session && !justSignedIn) return setAuthOpen(true);
    setBusy(true);
    setError('');
    try {
      const { booking } = await api('/bookings', { method: 'POST', body: { service, startAt: chosen.startAt } });
      setBooked(booking);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {
      setError(e.message);
      if (e.status === 409) {
        setSlot(null);
        loadSlots();
      }
    } finally {
      setBusy(false);
    }
  }

  if (booked) {
    return (
      <Success
        booking={booked}
        email={session?.user?.email}
        onAnother={() => { setBooked(null); setSlot(null); loadSlots(); }}
      />
    );
  }

  const summaryText = chosen
    ? `${current.name} on ${fmtDay(chosen.startAt)} at ${fmtTime(chosen.startAt)}`
    : '';

  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
      <div className="min-w-0 lg:col-span-8">
        <h1 className="font-display text-4xl font-bold tracking-[-0.03em] sm:text-5xl">Book a time</h1>
        <p className="mt-3 max-w-lg text-[1.02rem] leading-relaxed text-muted">
          Only real openings are shown. They change with the service you pick, because a beard
          trim needs a longer gap in the barber's day.
        </p>

        <div className="mt-10 space-y-10">
          <Step n={1} title="Service" done>
            <ServicePicker value={service} onChange={(k) => { setService(k); setSlot(null); }} />
          </Step>

          <Step n={2} title="Day" done={!!date} aside={<span className="text-[0.88rem] text-muted">{monthsLabel(days)}</span>}>
            <DayPicker days={days} value={date} onChange={pickDate} todayStr={todayStr} />
            {days && !days.some((d) => d.available) && (
              <p className="mt-4 text-[0.95rem] text-muted">The next two weeks are fully booked. Call the shop to join the waiting list.</p>
            )}
          </Step>

          <div ref={timeRef} className="scroll-mt-24">
            <Step
              n={3}
              title="Time"
              done={!!slot}
              aside={date && <span className="text-[0.88rem] text-muted">{fmtDay(dateFromStr(date))}</span>}
            >
              {date ? (
                <TimePicker slots={slots} value={slot} onChange={setSlot} />
              ) : (
                <p className="text-[0.95rem] text-muted">Pick a day to see its times.</p>
              )}
            </Step>
          </div>
        </div>
      </div>

      {/* Summary: sticky card on desktop, bottom bar on phones. */}
      <aside className="lg:col-span-4">
        <div className="hidden rounded-xl border border-line bg-white p-6 shadow-soft lg:sticky lg:top-24 lg:block">
          <p className="font-display text-lg font-semibold tracking-tight">Your booking</p>
          <ul className="mt-5 space-y-3.5 text-[0.93rem]">
            <SummaryRow icon={Scissors} label={`${current.name}, ${current.durationMin} min`} />
            <SummaryRow icon={CalendarDays} label={date ? fmtDay(dateFromStr(date)) : 'Pick a day'} muted={!date} />
            <SummaryRow
              icon={Clock}
              label={chosen ? `${fmtTime(chosen.startAt)} – ${fmtTime(chosen.endAt)}` : 'Pick a time'}
              muted={!chosen}
            />
          </ul>
          <div className="mt-6 flex items-baseline justify-between border-t border-line pt-5">
            <span className="text-[0.9rem] text-muted">Pay at the shop</span>
            <span className="font-display text-2xl font-semibold tabular-nums">{current.price} JOD</span>
          </div>
          {error && <ErrorNote>{error}</ErrorNote>}
          <ConfirmButton disabled={!chosen || busy} busy={busy} onClick={() => confirm()} className="mt-5 w-full" />
          <p className="mt-3 text-center text-[0.8rem] text-muted">Free to cancel until 1 hour before.</p>
        </div>

        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md lg:hidden">
          {error && <ErrorNote className="mb-3 mt-0">{error}</ErrorNote>}
          <div className="flex items-center gap-4">
            <div className="min-w-0 flex-1">
              <p className="truncate text-[0.95rem] font-medium">
                {chosen ? `${fmtTime(chosen.startAt)}, ${fmtDay(chosen.startAt).split(' ').slice(0, 2).join(' ')}` : current.name}
              </p>
              <p className="text-[0.8rem] text-muted">{chosen ? `${current.name}, ${current.price} JOD` : 'Pick a day and time'}</p>
            </div>
            <ConfirmButton disabled={!chosen || busy} busy={busy} onClick={() => confirm()} short />
          </div>
        </div>
      </aside>

      <AuthDialog
        open={authOpen}
        summary={summaryText}
        onClose={() => setAuthOpen(false)}
        onDone={() => { setAuthOpen(false); confirm(true); }}
      />
    </div>
  );
}

function SummaryRow({ icon: Icon, label, muted }) {
  return (
    <li className={`flex items-center gap-3 ${muted ? 'text-muted' : 'text-ink'}`}>
      <Icon size={17} strokeWidth={1.75} className="shrink-0 text-muted" aria-hidden="true" />
      {label}
    </li>
  );
}

function ConfirmButton({ disabled, busy, onClick, short, className = '' }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`h-12 shrink-0 rounded-lg bg-copper px-6 font-medium text-white shadow-[0_8px_20px_-10px_rgb(201_123_61/0.9)] transition-[background-color,box-shadow,transform,opacity] duration-200 hover:bg-copper-deep active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-ink/15 disabled:text-ink/45 disabled:shadow-none ${className}`}
    >
      {busy ? 'Booking…' : short ? 'Confirm' : 'Confirm booking'}
    </button>
  );
}

function ErrorNote({ children, className = 'mt-5' }) {
  return (
    <p role="alert" className={`rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-[0.86rem] leading-snug text-red-700 ${className}`}>
      {children}
    </p>
  );
}
