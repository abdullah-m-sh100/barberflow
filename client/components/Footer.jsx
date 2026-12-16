'use client';
import Link from 'next/link';
import Logo from './brand/Logo';
import { useI18n, useSwitchLocale } from '@/lib/i18n/I18nProvider';

export default function Footer() {
  const { t } = useI18n();
  const switchLocale = useSwitchLocale();
  const link = 'text-cream/70 transition-colors hover:text-cream';
  return (
    <footer className="border-t border-line bg-bg-deep">
      <div className="mx-auto grid max-w-[1360px] gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1fr_auto] md:items-end lg:px-12">
        <div>
          <Logo variant="stacked" height={64} />
          <p className="mt-6 text-[0.9rem] text-muted">{t('brand.tagline')}</p>
        </div>
        <div className="flex flex-col gap-6 md:items-end">
          <nav className="flex flex-wrap gap-x-7 gap-y-3 text-[0.9rem]">
            <Link href="/book" className={link}>{t('nav.book')}</Link>
            <Link href="/bookings" className={link}>{t('nav.myBookings')}</Link>
            <Link href="/login" className={link}>{t('nav.signIn')}</Link>
            <button onClick={switchLocale} className={link}>{t('nav.language')}</button>
          </nav>
          <p className="text-[0.8rem] text-subtle">
            {t('footer.rights', { year: new Date().getFullYear() })} <span aria-hidden="true">·</span> {t('footer.note')}
          </p>
        </div>
      </div>
    </footer>
  );
}
