'use client';
import { useState } from 'react';
import { CalendarPlus, MapPin, Clock } from 'lucide-react';
import { icsHref, SHOP_ADDRESS } from '@/lib/ics';
import { fmtTime, shopDateStr, dateFromStr } from '@/lib/time';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { buttonClass } from '../ui/Button';

const CANCEL_CUTOFF_MS = 60 * 60 * 1000;

function useWhenLabel() {
  const { t } = useI18n();
  return (startAt) => {
    const days = Math.round((dateFromStr(shopDateStr(startAt)) - dateFromStr(shopDateStr())) / 86_400_000);
    if (days === 0) return t('mine.today');
    if (days === 1) return t('mine.tomorrow');
    if (days < 7) return t('mine.inDays', { n: days });
    const w = Math.round(days / 7);
    return w === 1 ? t('mine.inWeek') : t('mine.inWeeks', { n: w });
  };
}

/** An appointment card: date stub, perforation, details. */
export default function NextVisit({ booking, onCancel, compact = false }) {
  const { t, fmt, locale } = useI18n();
  const whenLabel = useWhenLabel();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const serviceName = t(`services.${booking.service}.name`);
  const canCancel = new Date(booking.startAt).getTime() - Date.now() > CANCEL_CUTOFF_MS;
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SHOP_ADDRESS)}`;

  async function cancel() {
    setBusy(true);
    const ok = await onCancel(booking);
    setBusy(false);
    if (!ok) setConfirming(false);
  }

  return (
    <article className="overflow-hidden rounded-lg border border-line bg-surface">
      <div className="flex flex-col sm:flex-row">
        <div className={`flex shrink-0 items-center gap-4 bg-navy px-6 py-5 sm:w-48 sm:flex-col sm:items-start sm:justify-between sm:gap-0 sm:py-6 ${compact ? '' : 'sm:min-h-[232px]'}`}>
          <p className="text-[0.85rem] font-medium text-brass">{whenLabel(booking.startAt)}</p>
          <div className="flex items-baseline gap-2 sm:block">
            <p className="font-display text-[2.6rem] leading-none tnum sm:text-[3.75rem]">{fmt.dayNum(booking.startAt)}</p>
            <p className="whitespace-nowrap text-[0.95rem] text-cream/70 sm:mt-2 sm:whitespace-normal">
              {fmt.weekdayLong(booking.startAt)}
              <span className="sm:hidden"> {fmt.monthShort(booking.startAt)}</span>
              <span className="hidden sm:inline">{locale === 'ar' ? '، ' : ', '}{fmt.month(booking.startAt)}</span>
            </p>
          </div>
        </div>

        <div className="h-px border-t border-dashed border-line sm:h-auto sm:w-px sm:border-s sm:border-t-0" aria-hidden="true" />

        <div className="flex flex-1 flex-col p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-display text-[2rem] leading-none tnum">
                <span dir="ltr">{fmtTime(booking.startAt)}</span>
                <span className="ms-2 font-sans text-[1rem] text-muted">{t('mine.to')} <span dir="ltr" className="tnum">{fmtTime(booking.endAt)}</span></span>
              </p>
              <p className="mt-3 text-[1rem]">{serviceName}</p>
            </div>
            <p className="shrink-0 font-display text-[1.4rem] tnum text-brass">{t('units.jod', { n: booking.price })}</p>
          </div>

          <ul className="mt-5 space-y-2.5 text-[0.9rem] text-muted">
            <li className="flex items-center gap-2.5"><Clock size={16} strokeWidth={1.5} aria-hidden="true" />{t('mine.inChair', { n: booking.durationMin })}</li>
            <li className="flex items-center gap-2.5">
              <MapPin size={16} strokeWidth={1.5} aria-hidden="true" />
              <a href={maps} target="_blank" rel="noreferrer" className="underline decoration-line underline-offset-4 hover:text-cream hover:decoration-cream">{t('home.address')}</a>
            </li>
          </ul>

          <div className="mt-auto pt-6">
            {confirming ? (
              <div className="animate-rise flex flex-col gap-3 rounded-sm border border-danger/35 bg-danger/[0.07] p-3.5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[0.9rem] text-danger">{t('mine.cancelAsk')}</p>
                <div className="flex shrink-0 gap-2">
                  <button onClick={() => setConfirming(false)} disabled={busy} className={buttonClass('secondary', 'sm')}>{t('mine.keep')}</button>
                  <button onClick={cancel} disabled={busy} className={buttonClass('danger', 'sm')}>{busy ? t('mine.cancelling') : t('mine.cancel')}</button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <a href={icsHref(booking, serviceName)} download="barberflow-booking.ics" className={buttonClass('secondary', 'sm', 'h-10')}>
                  <CalendarPlus size={17} strokeWidth={1.5} aria-hidden="true" /> {t('book.addCalendar')}
                </a>
                {canCancel ? (
                  <button onClick={() => setConfirming(true)} className={buttonClass('dangerText', 'sm', 'ms-auto h-10')}>{t('mine.cancel')}</button>
                ) : (
                  <p className="ms-auto text-[0.83rem] text-muted">{t('mine.tooLate')}</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
