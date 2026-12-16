// The flow really is a sequence, so steps are numbered.
export default function Step({ n, title, aside, children, done }) {
  return (
    <section className="border-t border-line pt-8 first:border-t-0 first:pt-0">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="flex items-baseline gap-3 font-display text-[1.35rem] font-semibold tracking-tight">
          <span
            className={`inline-grid size-7 shrink-0 place-items-center rounded-full text-[0.8rem] font-semibold tabular-nums transition-colors duration-300 ${
              done ? 'bg-ink text-white' : 'border border-line bg-white text-muted'
            }`}
            aria-hidden="true"
          >
            {n}
          </span>
          {title}
        </h2>
        {aside}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}
