'use client';
import Image from 'next/image';
import { useI18n } from '@/lib/i18n/I18nProvider';
import Button from '../ui/Button';
import SlotPreview from './SlotPreview';

export default function Hero() {
  const { t } = useI18n();
  return (
    <section className="relative isolate flex min-h-[100svh] flex-col justify-end overflow-hidden pt-[72px] lg:min-h-[min(100svh,960px)]">
      <Image
        src="https://images.unsplash.com/photo-1585747860715-2ba37e788b70"
        alt=""
        fill
        priority
        sizes="100vw"
        className="-z-20 object-cover object-[50%_35%]"
      />
      {/* Negative space for live text: dark on the reading side, then the floor. */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-bg via-bg/55 to-bg/30" />
      <div className="absolute inset-0 -z-10 ltr:bg-gradient-to-r rtl:bg-gradient-to-l from-bg/90 via-bg/45 to-transparent" />

      <div className="mx-auto grid w-full max-w-[1360px] gap-12 px-5 pb-12 sm:px-8 sm:pb-16 lg:grid-cols-12 lg:items-end lg:gap-10 lg:px-12 lg:pb-20">
        <div className="lg:col-span-7">
          <span className="bf-stripes block h-3 w-16 opacity-80" aria-hidden="true" />
          <h1 className="mt-7 max-w-[12ch] font-display text-[2.75rem] font-[450] leading-[1.08] tracking-[-0.015em] text-cream sm:text-[3.75rem] lg:text-[4.5rem]">
            {t('home.heroTitle')}
          </h1>
          <p className="mt-6 max-w-[34rem] text-[1.0625rem] leading-[1.65] text-cream/75 sm:text-[1.125rem]">{t('home.heroBody')}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button href="/book" size="lg">{t('home.heroCta')}</Button>
            <Button href="#services" variant="secondary" size="lg">{t('home.heroSecondary')}</Button>
          </div>
          <dl className="mt-12 hidden max-w-md grid-cols-2 gap-8 border-t border-white/15 pt-6 sm:grid">
            <div>
              <dt className="text-[0.8rem] text-muted">{t('home.factFrom')}</dt>
              <dd className="mt-1 font-display text-[1.6rem] tnum">{t('units.jod', { n: 8 })}</dd>
            </div>
            <div>
              <dt className="text-[0.8rem] text-muted">{t('home.factCancel')}</dt>
              <dd className="mt-1 font-display text-[1.6rem]">{t('home.factCancelValue')}</dd>
            </div>
          </dl>
        </div>
        <div className="lg:col-span-5 lg:max-w-[420px] lg:justify-self-end">
          <SlotPreview />
        </div>
      </div>
    </section>
  );
}
