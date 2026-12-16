'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronDown } from 'lucide-react';
import Logo from './Logo';
import { useSession, clearSession } from '@/lib/session';

function AccountMenu({ user }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const router = useRouter();

  useEffect(() => {
    if (!open) return;
    const close = (e) => (e.type === 'keydown' ? e.key === 'Escape' : !ref.current?.contains(e.target)) && setOpen(false);
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', close); };
  }, [open]);

  const first = user.name.split(' ')[0];
  const item = 'block rounded-md px-3 py-2 text-[0.9rem] text-ink-soft transition-colors hover:bg-paper hover:text-ink';

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-2 rounded-lg py-1.5 pl-1.5 pr-2.5 text-[0.92rem] text-ink-soft transition-colors hover:bg-white hover:text-ink"
      >
        <span className="grid size-7 place-items-center rounded-full bg-ink text-[0.78rem] font-semibold text-paper" aria-hidden="true">
          {first[0].toUpperCase()}
        </span>
        <span className="hidden sm:inline">{first}</span>
        <ChevronDown size={15} strokeWidth={1.75} className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      <div
        role="menu"
        className={`absolute right-0 top-[calc(100%+6px)] w-56 origin-top-right rounded-lg border border-line bg-white p-1.5 shadow-lift transition-[opacity,transform] duration-150 ${
          open ? 'scale-100 opacity-100' : 'pointer-events-none scale-[0.97] opacity-0'
        }`}
      >
        <p className="truncate px-3 pb-2 pt-1.5 text-[0.8rem] text-muted">{user.email}</p>
        <Link role="menuitem" href="/bookings" className={item} onClick={() => setOpen(false)}>My bookings</Link>
        {user.role === 'admin' && (
          <Link role="menuitem" href="/admin" className={item} onClick={() => setOpen(false)}>Dashboard</Link>
        )}
        <div className="my-1 h-px bg-line" />
        <button
          role="menuitem"
          onClick={() => { clearSession(); setOpen(false); router.push('/'); }}
          className={`${item} w-full text-left`}
        >
          Sign out
        </button>
      </div>
    </div>
  );
}

export default function Header() {
  const { session, ready } = useSession();
  const pathname = usePathname();
  const onHome = pathname === '/';

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link href="/" aria-label="BarberFlow home"><Logo /></Link>
        <nav className="flex items-center gap-1 text-[0.92rem]">
          <Link href={onHome ? '#services' : '/#services'} className="hidden rounded-md px-3 py-2 text-ink-soft transition-colors hover:text-ink md:block">Services</Link>
          <Link href={onHome ? '#hours' : '/#hours'} className="hidden rounded-md px-3 py-2 text-ink-soft transition-colors hover:text-ink md:block">Hours</Link>
          {/* Reserve the slot until the session is known, so nothing jumps. */}
          <div className="flex min-w-[64px] justify-end">
            {!ready ? null : session ? (
              <AccountMenu user={session.user} />
            ) : (
              <Link href={`/login${pathname !== '/' ? `?next=${encodeURIComponent(pathname)}` : ''}`} className="rounded-md px-3 py-2 text-ink-soft transition-colors hover:text-ink">
                Sign in
              </Link>
            )}
          </div>
          {pathname !== '/book' && (
            <Link
              href="/book"
              className="ml-1 rounded-lg bg-ink px-4 py-2 font-medium text-paper transition-[background-color,transform] duration-200 hover:bg-ink-soft active:scale-[0.98]"
            >
              Book now
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
