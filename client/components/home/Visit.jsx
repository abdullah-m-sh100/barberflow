'use client';
import { MapPin, Phone } from 'lucide-react';
import { useI18n } from '@/lib/i18n/I18nProvider';
import Reveal from '../ui/Reveal';
import Button from '../ui/Button';

export default function Visit() {
  const { t } = useI18n();
  const hours = t('home.hours');
  return (
    <section id="visit" className="scroll-mt-20">
      <div className="mx-auto grid max-w-[1360px] gap-12 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:px-12 lg:py-32">
        <Reveal className="lg:col-span-5">
          <h2 className="font-display text-[2rem] font-[450] leading-[1.15] sm:text-[2.5rem]">{t('home.findTitle')}</h2>
          <ul className="mt-8 space-y-4 text-[1rem] text-cream/85">
            <li className="flex items-start gap-3"><MapPin size={19} strokeWidth={1.5} className="mt-0.5 shrink-0 text-muted" aria-hidden="true" />{t('home.address')}</li>
            <li className="flex items-start gap-3">
              <Phone size={19} strokeWidth={1.5} className="mt-0.5 shrink-0 text-muted" aria-hidden="true" />
              <a href="tel:+962790000000" dir="ltr" className="tnum transition-colors hover:text-brass">+962 79 000 0000</a>
            </li>
          </ul>
        </Reveal>
        <Reveal delay={100} className="lg:col-span-6 lg:col-start-7">
          <dl className="border-t border-line">
            {hours.map((h) => (
              <div key={h.days} className="flex flex-col gap-1 border-b border-line py-5 sm:flex-row sm:items-baseline sm:justify-between">
                <dt className="text-[1.0625rem] font-medium">{h.days}</dt>
                <dd dir="ltr" className={`tnum rtl:text-right sm:text-end ${h.time.includes(':') ? 'text-cream/80' : 'text-muted'}`}>{h.time}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-sm text-[0.95rem] text-muted">{t('home.walkIns')}</p>
            <Button href="/book" variant="secondary">{t('home.pickTime')}</Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
