import { dateFromStr, fmtWeekdayShort, fmtMonthShort } from '@/lib/time';

function Skeleton() {
  return (
    <div className="flex gap-2 overflow-hidden sm:grid sm:grid-cols-7">
      {Array.from({ length: 14 }, (_, i) => (
        <div key={i} className="h-[84px] w-[68px] shrink-0 animate-pulse rounded-lg bg-line/60 sm:w-auto" />
      ))}
    </div>
  );
}

export default function DayPicker({ days, value, onChange, todayStr }) {
  if (!days) return <Skeleton />;

  return (
    <div
      role="radiogroup"
      aria-label="Day"
      className="-mx-5 flex snap-x gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-7 sm:overflow-visible sm:px-0 sm:pb-0"
    >
      {days.map((d) => {
        const date = dateFromStr(d.date);
        const open = d.available > 0;
        const active = d.date === value;
        const dayNum = Number(d.date.slice(8));
        const label = d.date === todayStr ? 'Today' : fmtWeekdayShort(date);
        const status = open ? `${d.available} free` : d.closed ? 'Closed' : 'Full';
        return (
          <button
            key={d.date}
            role="radio"
            aria-checked={active}
            aria-label={`${label} ${dayNum} ${fmtMonthShort(date)}, ${status}`}
            disabled={!open}
            onClick={() => onChange(d.date)}
            className={`relative flex h-[84px] w-[68px] shrink-0 snap-start flex-col items-center justify-center rounded-lg border text-center transition-[border-color,background-color,box-shadow] duration-200 sm:w-auto ${
              active
                ? 'border-copper bg-copper/[0.07] shadow-[0_0_0_3px_rgb(201_123_61/0.14)]'
                : open
                  ? 'border-line bg-white hover:border-ink/25 hover:shadow-soft'
                  : 'cursor-not-allowed border-dashed border-line bg-transparent'
            }`}
          >
            <span className={`text-[0.75rem] ${open ? 'text-muted' : 'text-muted/50'}`}>{label}</span>
            <span
              className={`font-display text-[1.6rem] font-semibold leading-tight tabular-nums ${
                active ? 'text-copper-deep' : open ? 'text-ink' : 'text-muted/40'
              }`}
            >
              {dayNum}
            </span>
            <span className={`text-[0.7rem] ${active ? 'text-copper-deep' : open ? 'text-ink-soft' : 'text-muted/50'}`}>
              {status}
            </span>
          </button>
        );
      })}
    </div>
  );
}
