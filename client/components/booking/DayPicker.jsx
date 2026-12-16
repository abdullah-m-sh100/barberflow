import { dateFromStr } from '@/lib/time';
import { useI18n } from '@/lib/i18n/I18nProvider';
import Skeleton from '../ui/Skeleton';

export default function DayPicker({ days, value, onChange, todayStr }) {
  const { t, fmt } = useI18n();
  if (!days) {
    return (
      <div className="flex gap-2 overflow-hidden sm:grid sm:grid-cols-7">
        {Array.from({ length: 14 }, (_, i) => <Skeleton key={i} className="h-[92px] w-[72px] shrink-0 sm:w-auto" />)}
      </div>
    );
  }
  return (
    <div role="radiogroup" aria-label={t('book.stepDay')} className="-mx-5 flex snap-x gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-7 sm:overflow-visible sm:px-0 sm:pb-0">
      {days.map((d) => {
        const date = dateFromStr(d.date);
        const open = d.available > 0;
        const active = d.date === value;
        const isToday = d.date === todayStr;
        const label = isToday ? t('book.today') : fmt.weekdayShort(date);
        const status = open ? t('units.free', { n: d.available }) : d.closed ? t('book.closed') : t('book.full');
        return (
          <button
            key={d.date}
            role="radio"
            aria-checked={active}
            aria-label={`${fmt.day(date)}, ${status}`}
            disabled={!open}
            onClick={() => onChange(d.date)}
            className={`flex h-[92px] w-[72px] shrink-0 snap-start flex-col items-center justify-center gap-0.5 rounded-md border text-center transition-[border-color,background-color] duration-200 sm:w-auto ${
              active ? 'border-brass bg-brass/[0.08]' : open ? 'border-line bg-surface hover:border-control' : 'cursor-not-allowed border-dashed border-line/70'
            }`}
          >
            <span className={`text-[0.75rem] ${active ? 'text-brass' : open ? 'text-muted' : 'text-subtle/60'}`}>{label}</span>
            <span className={`font-display text-[1.7rem] leading-none tnum ${active ? 'text-brass' : open ? 'text-cream' : 'text-subtle/50 line-through decoration-1'}`}>{fmt.dayNum(date)}</span>
            <span className={`text-[0.7rem] ${active ? 'text-brass' : open ? 'text-cream/70' : 'text-subtle/60'}`}>{status}</span>
          </button>
        );
      })}
    </div>
  );
}
