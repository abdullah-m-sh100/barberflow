import Image from 'next/image';
import Link from 'next/link';
import SlotPreview from './SlotPreview';

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 pb-20 pt-12 sm:px-8 sm:pt-16 lg:grid-cols-12 lg:gap-8 lg:pb-28 lg:pt-24">
        <div className="lg:col-span-6 lg:pt-10">
          <h1 className="font-display text-[3.1rem] font-bold leading-[0.95] tracking-[-0.035em] text-ink sm:text-[4.4rem] lg:text-[5.2rem]">
            Book your cut in seconds.
          </h1>
          <p className="mt-7 max-w-[30rem] text-[1.075rem] leading-relaxed text-muted">
            Pick a service, tap a free time, and you're in the chair. Every time you see is a real
            opening in the barber's day, worked out from how long your cut takes.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link
              href="/book"
              className="group inline-flex h-12 items-center gap-2 rounded-lg bg-copper px-6 font-medium text-white shadow-[0_8px_20px_-10px_rgb(201_123_61/0.9)] transition-[background-color,box-shadow,transform] duration-200 hover:bg-copper-deep hover:shadow-[0_12px_26px_-12px_rgb(201_123_61/1)] active:scale-[0.98]"
            >
              Book now
            </Link>
            <a
              href="#services"
              className="inline-flex h-12 items-center rounded-lg border border-line bg-white px-5 font-medium text-ink transition-colors duration-200 hover:border-ink/25"
            >
              See prices
            </a>
          </div>
          <dl className="mt-12 grid max-w-md grid-cols-2 gap-6 border-t border-line pt-6 text-sm">
            <div>
              <dt className="text-muted">Haircut from</dt>
              <dd className="mt-1 font-display text-2xl font-semibold tracking-tight">8 JOD</dd>
            </div>
            <div>
              <dt className="text-muted">Cancel free until</dt>
              <dd className="mt-1 font-display text-2xl font-semibold tracking-tight">1 hour before</dd>
            </div>
          </dl>
        </div>

        <div className="relative lg:col-span-6">
          <div className="relative ml-auto aspect-[4/5] w-full max-w-[520px] overflow-hidden rounded-xl bg-ink sm:aspect-[5/5] lg:aspect-[4/5]">
            <Image
              src="https://images.unsplash.com/photo-1585747860715-2ba37e788b70"
              alt="Three leather barber chairs under warm pendant lights in a brick-walled shop"
              fill
              priority
              sizes="(min-width: 1024px) 520px, 100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent" />
          </div>
          <div className="relative -mt-28 px-3 sm:px-8 lg:absolute lg:left-6 lg:bottom-8 xl:-left-14 xl:bottom-10 lg:mt-0 lg:px-0">
            <SlotPreview />
          </div>
        </div>
      </div>
    </section>
  );
}
