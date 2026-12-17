// The flow really is a sequence, so steps are numbered.
export default function Step({ n, title, aside, children, done }) {
  return (
    <section className="border-t border-line pt-9 first:border-t-0 first:pt-0">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="flex items-baseline gap-3.5 font-display text-[1.5rem] leading-tight">
          <span
            className={`inline-grid size-7 shrink-0 translate-y-[-2px] place-items-center rounded-full border font-sans text-[0.8rem] font-semibold tnum transition-colors duration-300 ${
              done ? 'border-brass bg-brass text-charcoal' : 'border-control text-muted'
            }`}
            aria-hidden="true"
          >
            {n}
          </span>
          {title}
        </h2>
        {aside}
      </div>
      <div className="mt-6">{children}</div>
    </section>
  );
}
