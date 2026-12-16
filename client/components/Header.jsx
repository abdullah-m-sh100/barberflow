'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronDown, Menu, X, Languages } from 'lucide-react';
import Logo from './brand/Logo';
import { buttonClass } from './ui/Button';
import { useSession, clearSession } from '@/lib/session';
import { useI18n, useSwitchLocale } from '@/lib/i18n/I18nProvider';

function useOutside(open, ref, close) {
  useEffect(() => {
    if (!open) return;
    const h = (e) => (e.type === 'keydown' ? e.key === 'Escape' : !ref.current?.contains(e.target)) && close();
    document.addEventListener('pointerdown', h);
    document.addEventListener('keydown', h);
    return () => { document.removeEventListener('pointerdown', h); document.removeEventListener('keydown', h); };
  }, [open, ref, close]);
}

function AccountMenu({ user }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const router = useRouter();
  useOutside(open, ref, () => setOpen(false));
  const first = user.name.split(' ')[0];
  const item = 'block rounded-sm px-3 py-2.5 text-[0.9rem] text-cream/85 transition-colors hover:bg-white/[0.05] hover:text-cream text-start w-full';

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={t('nav.account')}
        className="flex h-10 items-center gap-2 rounded-sm ps-1.5 pe-2 text-[0.9rem] text-cream/85 transition-colors hover:bg-white/[0.04] hover:text-cream"
      >
        <span className="grid size-7 place-items-center rounded-full border border-brass/60 text-[0.75rem] font-semibold text-brass" aria-hidden="true">
          {first[0]?.toUpperCase()}
        </span>
        <span className="hidden max-w-28 truncate lg:inline">{first}</span>
        <ChevronDown size={15} strokeWidth={1.75} className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      <div
        role="menu"
        className={`absolute end-0 top-[calc(100%+8px)] w-60 origin-top rounded-md border border-line bg-raised p-1.5 shadow-float transition-[opacity,transform] duration-200 ${
          open ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-1 opacity-0'
        }`}
      >
        <p className="truncate px-3 pb-2 pt-1.5 text-[0.8rem] text-muted" dir="ltr">{user.email}</p>
        <Link role="menuitem" href="/bookings" className={item} onClick={() => setOpen(false)}>{t('nav.myBookings')}</Link>
        {user.role === 'admin' && <Link role="menuitem" href="/admin" className={item} onClick={() => setOpen(false)}>{t('nav.dashboard')}</Link>}
        <div className="my-1 h-px bg-line" />
        <button role="menuitem" className={item} onClick={() => { clearSession(); setOpen(false); router.push('/'); }}>
          {t('nav.signOut')}
        </button>
      </div>
    </div>
  );
}

function LangToggle({ className = '' }) {
  const { t } = useI18n();
  const switchLocale = useSwitchLocale();
  return (
    <button
      onClick={switchLocale}
      aria-label={t('nav.languageLabel')}
      className={`flex h-10 items-center gap-2 rounded-sm px-3 text-[0.9rem] text-cream/80 transition-colors hover:bg-white/[0.04] hover:text-cream ${className}`}
    >
      <Languages size={16} strokeWidth={1.75} aria-hidden="true" />
      <span lang={t('nav.language') === 'English' ? 'en' : 'ar'}>{t('nav.language')}</span>
    </button>
  );
}

/**
 * Global navigation. Over the home hero it starts transparent and settles
 * into charcoal once the page scrolls; elsewhere it is solid.
 */
export default function Header({ overlay = false }) {
  const { t } = useI18n();
  const { session, ready } = useSession();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(!overlay);
  const [drawer, setDrawer] = useState(false);
  const onHome = pathname === '/';

  useEffect(() => {
    if (!overlay) return;
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, [overlay]);

  useEffect(() => { setDrawer(false); }, [pathname]);
  useEffect(() => { document.body.style.overflow = drawer ? 'hidden' : ''; }, [drawer]);

  const anchor = (id) => (onHome ? `#${id}` : `/#${id}`);
  const link = 'rounded-sm px-3 py-2 text-[0.9rem] text-cream/80 transition-colors hover:text-cream';
  const signInHref = `/login${pathname !== '/' ? `?next=${encodeURIComponent(pathname)}` : ''}`;

  return (
    <header
      className={`${overlay ? 'fixed' : 'sticky'} inset-x-0 top-0 z-40 transition-[background-color,border-color] duration-300 ${
        scrolled || drawer ? 'border-b border-line bg-charcoal/92 backdrop-blur-md' : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-[1360px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
        <Link href="/" aria-label={t('nav.home')} className="shrink-0 rounded-sm">
          <Logo height={26} />
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label={t('nav.menu')}>
          <Link href={anchor('services')} className={link}>{t('nav.services')}</Link>
          <Link href={anchor('visit')} className={link}>{t('nav.hours')}</Link>
          <span className="mx-2 h-5 w-px bg-line" aria-hidden="true" />
          <LangToggle />
          <div className="flex min-w-[88px] justify-end">
            {!ready ? null : session ? <AccountMenu user={session.user} /> : <Link href={signInHref} className={link}>{t('nav.signIn')}</Link>}
          </div>
          {pathname !== '/book' && <Link href="/book" className={buttonClass('primary', 'sm', 'ms-2 h-10 px-4')}>{t('nav.book')}</Link>}
        </nav>

        {/* Phones: book stays one tap away; the rest sits in the drawer. */}
        <div className="flex items-center gap-1 md:hidden">
          {pathname !== '/book' && <Link href="/book" className={buttonClass('primary', 'sm', 'h-10')}>{t('nav.bookShort')}</Link>}
          <button
            onClick={() => setDrawer((d) => !d)}
            aria-expanded={drawer}
            aria-controls="mobile-nav"
            aria-label={drawer ? t('nav.close') : t('nav.menu')}
            className="grid size-11 place-items-center rounded-sm text-cream transition-colors hover:bg-white/[0.05]"
          >
            {drawer ? <X size={22} strokeWidth={1.6} /> : <Menu size={22} strokeWidth={1.6} />}
          </button>
        </div>
      </div>

      <div
        id="mobile-nav"
        hidden={!drawer}
        className="h-[calc(100dvh-72px)] overflow-y-auto border-t border-line bg-charcoal px-5 pb-10 pt-6 md:hidden"
      >
        <nav className="flex flex-col" aria-label={t('nav.menu')}>
          {[
            [anchor('services'), t('nav.services')],
            [anchor('visit'), t('nav.hours')],
            ...(session ? [['/bookings', t('nav.myBookings')]] : []),
            ...(session?.user.role === 'admin' ? [['/admin', t('nav.dashboard')]] : []),
          ].map(([href, label]) => (
            <Link key={href} href={href} onClick={() => setDrawer(false)} className="border-b border-line py-4 font-display text-[1.6rem] text-cream">
              {label}
            </Link>
          ))}
        </nav>
        <div className="mt-8 flex flex-col gap-3">
          <Link href="/book" className={buttonClass('primary', 'lg', 'w-full')}>{t('nav.book')}</Link>
          {session ? (
            <button onClick={() => { clearSession(); setDrawer(false); }} className={buttonClass('secondary', 'lg', 'w-full')}>{t('nav.signOut')}</button>
          ) : (
            <Link href={signInHref} className={buttonClass('secondary', 'lg', 'w-full')}>{t('nav.signIn')}</Link>
          )}
          <LangToggle className="justify-center" />
        </div>
      </div>
    </header>
  );
}
