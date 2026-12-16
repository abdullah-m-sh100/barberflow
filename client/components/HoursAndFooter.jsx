import Link from 'next/link';
import { MapPin, Phone } from 'lucide-react';
import Logo from './Logo';
import Reveal from './Reveal';
import { HOURS } from '@/lib/services';

export function Hours() {
  return (
    <section id="hours" className="scroll-mt-20">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:py-28">
        <Reveal className="lg:col-span-5">
          <h2 className="font-display text-4xl font-bold tracking-[-0.03em] sm:text-5xl">Find the chair</h2>
          <ul className="mt-8 space-y-4 text-[0.98rem]">
            <li className="flex items-start gap-3"><MapPin size={18} strokeWidth={1.75} className="mt-0.5 text-muted" aria-hidden="true" />Rainbow Street 14, Jabal Amman</li>
            <li className="flex items-start gap-3"><Phone size={18} strokeWidth={1.75} className="mt-0.5 text-muted" aria-hidden="true" /><a href="tel:+962790000000" className="hover:text-copper">+962 79 000 0000</a></li>
          </ul>
        </Reveal>

        <Reveal delay={100} className="lg:col-span-7">
          <dl className="divide-y divide-line rounded-xl border border-line bg-white shadow-soft">
            {HOURS.map((h) => (
              <div key={h.days} className="flex flex-col gap-1 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
                <dt className="font-medium">{h.days}</dt>
                <dd className={`tabular-nums ${h.time === 'Closed' ? 'text-muted' : 'text-ink-soft'}`}>{h.time}</dd>
              </div>
            ))}
            <div className="flex flex-col items-start gap-4 px-6 py-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[0.95rem] text-muted">Walk-ins welcome when the chair is free. Booked clients go first.</p>
              <Link href="/book" className="shrink-0 rounded-lg bg-ink px-5 py-2.5 text-sm font-medium text-white transition-colors duration-200 hover:bg-ink-soft">
                Pick a time
              </Link>
            </div>
          </dl>
        </Reveal>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <Logo className="text-ink" />
        <nav className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/book" className="hover:text-ink">Book</Link>
          <Link href="/bookings" className="hover:text-ink">My bookings</Link>
          <Link href="/login" className="hover:text-ink">Sign in</Link>
        </nav>
        <p>© {new Date().getFullYear()} BarberFlow</p>
      </div>
    </footer>
  );
}
