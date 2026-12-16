import { Check } from 'lucide-react';
import { fmtTime, hourOf } from '@/lib/time';
import { useI18n } from '@/lib/i18n/I18nProvider';
import Skeleton from '../ui/Skeleton';

const GROUPS = [
  { key: 'morning', test: (h) => h < 12 },
  { key: 'afternoon', test: (h) => h >= 12 && h < 17 },
  { key: 'evening', test: (h) => h >= 17 },
];

export default function TimePicker({ slots, value, onChange }) {
  const { t } = useI18n();
  if (!slots) return <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">{Array.from({ length: 12 }, (_, i) => <Skeleton key={i} className="h-11" />)}</div>;
  if (!slots.length) return <p className="rounded-md border border-dashed border-line px-4 py-8 text-center text-muted">{t('book.noTimes')}</p>;

  return (
    <div className="space-y-7">
      {GROUPS.map((g) => {
        const list = slots.filter((s) => g.test(hourOf(s.startAt)));
        if (!list.length) return null;
        return (
          <div key={g.key}>
            <p className="mb-3 text-[0.85rem] text-muted">{t(`book.${g.key}`)}</p>
            <ul className="grid grid-cols-4 gap-2 sm:grid-cols-6">
              {list.map((s, i) => {
                const active = value === s.startAt;
                return (
                  <li key={s.startAt} className="animate-rise" style={{ animationDelay: `${Math.min(i, 12) * 22}ms` }}>
                    <button
                      onClick={() => onChange(active ? null : s.startAt)}
                      aria-pressed={active}
                      dir="ltr"
                      className={`flex h-11 w-full items-center justify-center gap-1.5 rounded-sm border text-[0.9rem] font-medium tnum transition-[background-color,border-color,color] duration-150 ${
                        active ? 'border-brass bg-brass text-charcoal' : 'border-line bg-surface hover:border-control'
                      }`}
                    >
                      {active && <Check size={14} strokeWidth={3} aria-hidden="true" />}
                      {fmtTime(s.startAt)}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
