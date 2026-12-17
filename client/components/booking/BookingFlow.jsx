'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Clock, CalendarDays, Scissors } from 'lucide-react';
import { api } from '@/lib/api';
import { useSession } from '@/lib/session';
import { SERVICES } from '@/lib/services';
import { fmtTime, shopDateStr, dateFromStr } from '@/lib/time';
import { useI18n } from '@/lib/i18n/I18nProvider';
import Button from '../ui/Button';
import Notice from '../ui/Notice';
import Step from './Step';
import ServicePicker from './ServicePicker';
import DayPicker from './DayPicker';
import TimePicker from './TimePicker';
import AuthDialog from './AuthDialog';
import Success from './Success';

export default function BookingFlow() {
  const { t, fmt, serverMsg } = useI18n();
  const params = useSearchParams();
  const router = useRouter();
  const { session } = useSession();

  const initialService = SERVICES.some((s) => s.key === params.get('service')) ? params.get('service') : 'haircut';
  // "HH:mm" today, from the home page card. Read once: the URL is rewritten below.
  const wantedTime = useRef(params.get('time')).current;
  const wantedDate = useRef(params.get('date')).current;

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
  const targetDate = /^\d{4}-\d{2}-\d{2}$/.test(wantedDate ?? '') ? wantedDate : todayStr;
  const timeRef = useRef(null);
  const consumedWanted = useRef(false);

  const current = SERVICES.find((s) => s.key === service);
  const serviceName = t(`services.${service}.name`);
  const price = t('units.jod', { n: current.price });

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
          if (wantedTime && !consumedWanted.current && days.some((d) => d.date === targetDate && d.available)) return targetDate;
          return days.find((d) => d.available)?.date ?? null;
        });
      })
      .catch((e) => e.name !== 'AbortError' && setError(e.message));
    return () => ctrl.abort();
  }, [service, targetDate, wantedTime]);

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
            if (wantedTime && !consumedWanted.current && date === targetDate) {
              consumedWanted.current = true;
              return slots.find((s) => fmtTime(s.startAt) === wantedTime)?.startAt ?? null;
            }
            return null;
          });
        })
        .catch((e) => e.name !== 'AbortError' && setError(e.message));
    },
    [date, service, targetDate, wantedTime]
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
    return <Success booking={booked} email={session?.user?.email} onAnother={() => { setBooked(null); setSlot(null); loadSlots(); }} />;
  }

  const summaryText = chosen ? t('book.summaryLine', { service: serviceName, day: fmt.day(chosen.startAt), time: fmtTime(chosen.startAt) }) : '';
  const months = days?.length
    ? [...new Set([days[0], days[days.length - 1]].map((d) => fmt.month(dateFromStr(d.date))))].join(' – ')
    : '';
  const errorText = error && serverMsg(error);

  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
      <div className="min-w-0 lg:col-span-8">
        <h1 className="font-display text-[2.5rem] font-[450] leading-[1.1] sm:text-[3.25rem]">{t('book.title')}</h1>
        <p className="mt-4 max-w-xl text-[1.02rem] leading-relaxed text-muted">{t('book.intro')}</p>

        <div className="mt-12 space-y-10">
          <Step n={1} title={t('book.stepService')} done>
            <ServicePicker value={service} onChange={(k) => { setService(k); setSlot(null); }} />
          </Step>

          <Step n={2} title={t('book.stepDay')} done={!!date} aside={<span className="text-[0.88rem] text-muted">{months}</span>}>
            <DayPicker days={days} value={date} onChange={pickDate} todayStr={todayStr} />
            {days && !days.some((d) => d.available) && <p className="mt-4 text-[0.95rem] text-muted">{t('book.allFull')}</p>}
          </Step>

          <div ref={timeRef} className="scroll-mt-24">
            <Step n={3} title={t('book.stepTime')} done={!!slot} aside={date && <span className="text-[0.88rem] text-muted">{fmt.day(dateFromStr(date))}</span>}>
              {date ? <TimePicker slots={slots} value={slot} onChange={setSlot} /> : <p className="text-[0.95rem] text-muted">{t('book.pickDayFirst')}</p>}
            </Step>
          </div>
        </div>
      </div>

      {/* Summary: sticky panel on desktop, bottom bar on phones. */}
      <aside className="lg:col-span-4">
        <div className="hidden rounded-lg border border-line bg-surface p-6 lg:sticky lg:top-24 lg:block">
          <p className="font-display text-[1.35rem]">{t('book.summary')}</p>
          <ul className="mt-6 space-y-4 text-[0.94rem]">
            <SummaryRow icon={Scissors} label={`${serviceName} · ${t('units.min', { n: current.durationMin })}`} />
            <SummaryRow icon={CalendarDays} label={date ? fmt.day(dateFromStr(date)) : t('book.pickDay')} muted={!date} />
            <SummaryRow
              icon={Clock}
              label={chosen ? <span dir="ltr" className="tnum">{fmtTime(chosen.startAt)} – {fmtTime(chosen.endAt)}</span> : t('book.pickTime')}
              muted={!chosen}
            />
          </ul>
          <div className="mt-6 flex items-baseline justify-between border-t border-line pt-5">
            <span className="text-[0.9rem] text-muted">{t('book.payAtShop')}</span>
            <span className="font-display text-[1.75rem] tnum text-brass">{price}</span>
          </div>
          {errorText && <Notice tone="error" className="mt-5">{errorText}</Notice>}
          <Button size="lg" disabled={!chosen || busy} onClick={() => confirm()} className="mt-5 w-full">
            {busy ? t('book.confirming') : t('book.confirm')}
          </Button>
          <p className="mt-3 text-center text-[0.8rem] text-muted">{t('book.cancelNote')}</p>
        </div>

        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-charcoal/95 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md lg:hidden">
          {errorText && <Notice tone="error" className="mb-3">{errorText}</Notice>}
          <div className="flex items-center gap-4">
            <div className="min-w-0 flex-1">
              <p className="truncate text-[0.95rem] font-medium">
                {chosen ? <><span dir="ltr" className="tnum">{fmtTime(chosen.startAt)}</span> · {fmt.dayShort(chosen.startAt)}</> : serviceName}
              </p>
              <p className="truncate text-[0.8rem] text-muted">{chosen ? `${serviceName} · ${price}` : `${t('book.pickDay')} · ${t('book.pickTime')}`}</p>
            </div>
            <Button disabled={!chosen || busy} onClick={() => confirm()} className="h-12">
              {busy ? t('book.confirming') : t('book.confirmShort')}
            </Button>
          </div>
        </div>
      </aside>

      <AuthDialog open={authOpen} summary={summaryText} onClose={() => setAuthOpen(false)} onDone={() => { setAuthOpen(false); confirm(true); }} />
    </div>
  );
}

function SummaryRow({ icon: Icon, label, muted }) {
  return (
    <li className={`flex items-center gap-3 ${muted ? 'text-muted' : 'text-cream'}`}>
      <Icon size={17} strokeWidth={1.5} className="shrink-0 text-brass/80" aria-hidden="true" />
      {label}
    </li>
  );
}
