'use client';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Languages } from 'lucide-react';
import AuthForm from './AuthForm';
import Logo from './brand/Logo';
import Mark from './brand/Mark';
import { api } from '@/lib/api';
import { useSession } from '@/lib/session';
import { useI18n, useSwitchLocale } from '@/lib/i18n/I18nProvider';
import { fmtTime } from '@/lib/time';

const safeNext = (n) => (n && n.startsWith('/') && !n.startsWith('//') ? n : null);

function NextOpening() {
  const { t, fmt, locale } = useI18n();
  const [slot, setSlot] = useState(null);
  useEffect(() => {
    const ctrl = new AbortController();
    (async () => {
      const { days } = await api('/availability/days?service=haircut&days=7', { signal: ctrl.signal });
      const day = days.find((d) => d.available);
      if (!day) return;
      const { slots } = await api(`/availability/slots?service=haircut&date=${day.date}`, { signal: ctrl.signal });
      if (slots[0]) setSlot(slots[0]);
    })().catch(() => {});
    return () => ctrl.abort();
  }, []);
  return (
    <div className={`border-s-2 border-brass ps-5 transition-opacity duration-500 ${slot ? 'opacity-100' : 'opacity-0'}`}>
      <p className="text-[0.85rem] text-cream/60">{t('auth.nextChair')}</p>
      <p className="mt-1 font-display text-[1.75rem] leading-tight text-cream">
        {slot ? <>{fmt.day(slot.startAt)}{locale === 'ar' ? '، ' : ', '}<span dir="ltr" className="tnum">{fmtTime(slot.startAt)}</span></> : '\u00a0'}
      </p>
    </div>
  );
}

export default function LoginView() {
  const { t } = useI18n();
  const switchLocale = useSwitchLocale();
  const params = useSearchParams();
  const router = useRouter();
  const { session, ready } = useSession();
  const [mode, setMode] = useState(params.get('mode') === 'register' ? 'register' : 'login');
  const next = safeNext(params.get('next'));
  const go = (user) => router.replace(next ?? (user?.role === 'admin' ? '/admin' : '/bookings'));

  useEffect(() => {
    if (ready && session) go(session.user);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="flex flex-col px-5 py-6 sm:px-10 lg:px-16">
        <div className="flex items-center justify-between">
          <Link href="/" aria-label={t('nav.home')} className="rounded-sm"><Logo height={24} /></Link>
          <button onClick={switchLocale} aria-label={t('nav.languageLabel')} className="flex h-10 items-center gap-2 rounded-sm px-3 text-[0.9rem] text-cream/80 hover:text-cream">
            <Languages size={16} strokeWidth={1.75} aria-hidden="true" />{t('nav.language')}
          </button>
        </div>

        <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-14">
          <Mark size={40} color="var(--color-brass)" className="mb-8" />
          <h1 key={mode} className="animate-rise font-display text-[2.25rem] font-[450] leading-[1.15] sm:text-[2.75rem]">
            {mode === 'login' ? t('auth.loginTitle') : t('auth.registerTitle')}
          </h1>
          <p className="mt-3 text-[1rem] leading-relaxed text-muted">{mode === 'login' ? t('auth.loginSub') : t('auth.registerSub')}</p>
          <div className="mt-10"><AuthForm initialMode={mode} onModeChange={setMode} onDone={go} /></div>
        </div>

        <p className="text-center text-[0.85rem] text-muted sm:text-start">
          {t('auth.walkIn')} <Link href="/#visit" className="text-cream underline decoration-line underline-offset-4 hover:decoration-cream">{t('auth.seeHours')}</Link>
        </p>
      </div>

      <div className="relative hidden overflow-hidden bg-surface lg:sticky lg:top-0 lg:block lg:h-dvh">
        <Image src="https://images.unsplash.com/photo-1503951914875-452162b0f3f1" alt="" fill priority sizes="55vw" className="object-cover brightness-[0.8]" />
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/20 to-transparent" />
        <div className="absolute inset-x-14 bottom-14 max-w-md"><NextOpening /></div>
      </div>
    </div>
  );
}
