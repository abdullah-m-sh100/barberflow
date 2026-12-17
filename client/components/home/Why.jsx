'use client';
import Image from 'next/image';
import { CalendarCheck2, Armchair, MailCheck, CalendarX2 } from 'lucide-react';
import { useI18n } from '@/lib/i18n/I18nProvider';
import Reveal from '../ui/Reveal';

const ICONS = [CalendarCheck2, Armchair, MailCheck, CalendarX2];

export default function Why() {
  const { t } = useI18n();
  const items = t('home.why');
  return (
    <section className="border-y border-line bg-navy">
      <div className="mx-auto grid max-w-[1360px] lg:grid-cols-12">
        <div className="relative min-h-[320px] lg:col-span-5 lg:min-h-[640px]">
          <Image
            src="https://images.unsplash.com/photo-1621605815971-fbc98d665033"
            alt=""
            fill
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="object-cover brightness-[0.75]"
          />
        </div>
        <div className="px-5 py-16 sm:px-8 lg:col-span-7 lg:px-16 lg:py-24">
          <Reveal>
            <h2 className="font-display text-[2rem] font-[450] leading-[1.15] sm:text-[2.5rem]">{t('home.whyTitle')}</h2>
            <p className="mt-4 max-w-md text-[1.0625rem] text-cream/65">{t('home.whyBody')}</p>
          </Reveal>
          <dl className="mt-12 grid gap-x-10 sm:grid-cols-2">
            {items.map((it, i) => {
              const Icon = ICONS[i];
              return (
                <Reveal key={it.title} delay={i * 70} className="border-t border-white/10 py-7">
                  <dt className="flex items-center gap-3 text-[1.0625rem] font-semibold">
                    <Icon size={20} strokeWidth={1.5} className="shrink-0 text-brass" aria-hidden="true" />
                    {it.title}
                  </dt>
                  <dd className="mt-2.5 text-[0.95rem] leading-relaxed text-cream/65">{it.body}</dd>
                </Reveal>
              );
            })}
          </dl>
        </div>
      </div>
    </section>
  );
}
