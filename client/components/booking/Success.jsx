import Link from 'next/link';
import { CalendarPlus } from 'lucide-react';
import { fmtTime } from '@/lib/time';
import { icsHref } from '@/lib/ics';
import { useI18n } from '@/lib/i18n/I18nProvider';
import Mark from '../brand/Mark';
import Button, { buttonClass } from '../ui/Button';

export default function Success({ booking, email, onAnother }) {
  const { t, fmt } = useI18n();
  const rows = [
    [t('book.rowService'), `${t(`services.${booking.service}.name`)} · ${t('units.min', { n: booking.durationMin })}`],
    [t('book.rowDay'), fmt.day(booking.startAt)],
    [t('book.rowTime'), <span key="t" dir="ltr" className="tnum">{fmtTime(booking.startAt)} – {fmtTime(booking.endAt)}</span>],
    [t('book.rowPrice'), t('book.priceAtShop', { price: t('units.jod', { n: booking.price }) })],
  ];
  return (
    <div className="mx-auto max-w-xl pt-4 text-center sm:pt-10">
      <Mark size={48} color="var(--color-brass)" className="mx-auto animate-rise" />
      <h1 className="mt-8 font-display text-[2.5rem] font-[450] leading-tight sm:text-[3.25rem]">{t('book.successTitle')}</h1>
      <p className="mt-3 text-[1.02rem] text-muted">{t('book.successBody', { email })}</p>

      <dl className="mt-10 divide-y divide-line rounded-lg border border-line bg-surface text-start">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-baseline justify-between gap-4 px-5 py-4 sm:px-6">
            <dt className="text-[0.9rem] text-muted">{k}</dt>
            <dd className="text-end font-medium">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <a href={icsHref(booking, t(`services.${booking.service}.name`))} download="barberflow-booking.ics" className={buttonClass('secondary', 'lg')}>
          <CalendarPlus size={18} strokeWidth={1.6} aria-hidden="true" /> {t('book.addCalendar')}
        </a>
        <Button href="/bookings" size="lg">{t('book.toMyBookings')}</Button>
      </div>
      <button onClick={onAnother} className="mt-7 text-[0.9rem] text-muted underline decoration-line underline-offset-4 hover:text-cream">{t('book.another')}</button>
    </div>
  );
}
