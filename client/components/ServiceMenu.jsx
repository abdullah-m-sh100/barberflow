import Image from 'next/image';
import Link from 'next/link';
import Reveal from './Reveal';
import { SERVICES } from '@/lib/services';

const LONGEST = Math.max(...SERVICES.map((s) => s.durationMin));

// The time bar is drawn on the same 5-minute grid the booking engine uses,
// so a 35-minute service visibly takes more of the barber's hour.
function TimeBar({ minutes }) {
  const cells = LONGEST / 5;
  return (
    <div className="flex gap-[3px]" aria-hidden="true">
      {Array.from({ length: cells }, (_, i) => (
        <span
          key={i}
          className={`h-1.5 flex-1 rounded-[2px] ${i < minutes / 5 ? 'bg-ink' : 'bg-line'}`}
        />
      ))}
    </div>
  );
}

export default function ServiceMenu() {
  return (
    <section id="services" className="scroll-mt-20 border-t border-line bg-white">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-28">
        <Reveal className="max-w-xl">
          <h2 className="font-display text-4xl font-bold tracking-[-0.03em] sm:text-5xl">Two services, done properly.</h2>
          <p className="mt-4 text-[1.05rem] leading-relaxed text-muted">
            Prices are fixed and paid at the shop. The length of your service decides which
            times you'll be offered.
          </p>
        </Reveal>

        <ul className="mt-14 divide-y divide-line border-y border-line">
          {SERVICES.map((s, i) => (
            <Reveal as="li" key={s.key} delay={i * 90}>
              <Link
                href={`/book?service=${s.key}`}
                className="group grid grid-cols-[88px_1fr] items-center gap-5 py-7 sm:grid-cols-[120px_1fr_auto] sm:gap-8 sm:py-9"
              >
                <div className="relative aspect-square overflow-hidden rounded-lg bg-paper">
                  <Image
                    src={s.image}
                    alt=""
                    fill
                    sizes="120px"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                  />
                </div>

                <div className="min-w-0">
                  <div className="flex items-baseline justify-between gap-4 sm:block">
                    <h3 className="font-display text-2xl font-semibold tracking-tight sm:text-[1.75rem]">{s.name}</h3>
                    <p className="shrink-0 whitespace-nowrap font-display text-xl font-semibold tabular-nums sm:hidden">{s.price} JOD</p>
                  </div>
                  <p className="mt-1.5 max-w-md text-[0.95rem] leading-relaxed text-muted">{s.blurb}</p>
                  <div className="mt-4 flex max-w-xs items-center gap-3">
                    <div className="flex-1"><TimeBar minutes={s.durationMin} /></div>
                    <span className="w-14 shrink-0 text-right text-sm tabular-nums text-ink-soft">{s.durationMin} min</span>
                  </div>
                </div>

                <div className="hidden items-center gap-6 sm:flex">
                  <p className="font-display text-3xl font-semibold tabular-nums tracking-tight">
                    {s.price}<span className="ml-1 text-base font-medium text-muted">JOD</span>
                  </p>
                  <span className="rounded-lg border border-line px-4 py-2.5 text-sm font-medium transition-[background-color,border-color,color] duration-200 group-hover:border-ink group-hover:bg-ink group-hover:text-white">
                    Book this
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
