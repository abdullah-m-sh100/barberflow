'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { SERVICES } from '@/lib/services';
import DurationMeter from '../ui/DurationMeter';
import Reveal from '../ui/Reveal';
import { buttonClass } from '../ui/Button';

export default function Services() {
  const { t } = useI18n();
  return (
    <section id="services" className="scroll-mt-20">
      <div className="mx-auto max-w-[1360px] px-5 py-20 sm:px-8 lg:px-12 lg:py-32">
        <Reveal className="grid gap-6 lg:grid-cols-12">
          <h2 className="font-display text-[2rem] font-[450] leading-[1.15] tracking-[-0.01em] sm:text-[2.5rem] lg:col-span-6">{t('home.servicesTitle')}</h2>
          <p className="max-w-md text-[1.0625rem] leading-relaxed text-muted lg:col-span-5 lg:col-start-8 lg:self-end">{t('home.servicesBody')}</p>
        </Reveal>

        <div className="mt-14 grid gap-14 md:grid-cols-2 md:gap-8 lg:mt-20 lg:gap-12">
          {SERVICES.map((s, i) => (
            <Reveal key={s.key} delay={i * 100} className={i === 1 ? 'md:mt-24' : ''}>
              <Link href={`/book?service=${s.key}`} className="group block rounded-md">
                <div className="relative aspect-[3/2] overflow-hidden rounded-md bg-surface">
                  <Image
                    src={s.image}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 45vw, 100vw"
                    className="object-cover brightness-[0.85] transition-[transform,filter] duration-700 ease-out group-hover:scale-[1.03] group-hover:brightness-95"
                  />
                </div>
                <div className="mt-6 flex items-baseline justify-between gap-6 border-b border-line pb-5">
                  <h3 className="font-display text-[1.75rem] leading-tight">{t(`services.${s.key}.name`)}</h3>
                  <p className="shrink-0 font-display text-[1.75rem] tnum text-brass">{t('units.jod', { n: s.price })}</p>
                </div>
                <p className="mt-4 max-w-md text-[0.98rem] leading-relaxed text-muted">{t(`services.${s.key}.blurb`)}</p>
                <div className="mt-6 flex items-center justify-between gap-4">
                  <span className="flex items-center gap-3 text-[0.875rem] text-cream/80">
                    <DurationMeter minutes={s.durationMin} />
                    <span className="tnum">{t('units.min', { n: s.durationMin })}</span>
                  </span>
                  <span className={buttonClass('secondary', 'sm', 'group-hover:border-brass group-hover:text-brass')}>{t('home.bookThis')}</span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
