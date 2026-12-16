import Image from 'next/image';
import { CalendarCheck2, MailCheck, CalendarX2, Armchair } from 'lucide-react';
import Reveal from './Reveal';

const REASONS = [
  { icon: CalendarCheck2, title: 'Only real openings', body: 'You never pick a time and hear it\u2019s gone. If it\u2019s on screen, the chair is free for the full length of your service.' },
  { icon: Armchair, title: 'No waiting on the bench', body: 'Walk in at your time and sit straight down. The schedule is built so cuts don\u2019t overrun into yours.' },
  { icon: MailCheck, title: 'Confirmed by email', body: 'The moment you book, the time, service and price land in your inbox.' },
  { icon: CalendarX2, title: 'Plans change, that\u2019s fine', body: 'Cancel from My bookings up to an hour before. The slot goes back for someone else.' },
];

export default function Reasons() {
  return (
    <section className="relative isolate overflow-hidden bg-ink text-paper">
      <Image
        src="https://images.unsplash.com/photo-1621605815971-fbc98d665033"
        alt=""
        fill
        sizes="100vw"
        className="-z-10 object-cover opacity-[0.14]"
      />
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-28">
        <Reveal className="max-w-xl">
          <h2 className="font-display text-4xl font-bold tracking-[-0.03em] sm:text-5xl">Why book ahead with us</h2>
          <p className="mt-4 text-[1.05rem] leading-relaxed text-paper/65">
            The shop runs on one schedule. You see it as it is.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 sm:grid-cols-2">
          {REASONS.map(({ icon: Icon, title, body }, i) => (
            <Reveal
              key={title}
              delay={i * 80}
              className="group bg-ink/95 p-7 transition-colors duration-300 hover:bg-[#1f2a3b] sm:p-9"
            >
              <Icon size={26} strokeWidth={1.5} className="text-copper transition-transform duration-300 group-hover:-translate-y-0.5" aria-hidden="true" />
              <h3 className="mt-6 font-display text-xl font-semibold tracking-tight">{title}</h3>
              <p className="mt-2 max-w-sm text-[0.95rem] leading-relaxed text-paper/65">{body}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
