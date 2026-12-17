import { Check } from 'lucide-react';
import { SERVICES } from '@/lib/services';
import { useI18n } from '@/lib/i18n/I18nProvider';
import DurationMeter from '../ui/DurationMeter';

export default function ServicePicker({ value, onChange }) {
  const { t } = useI18n();
  return (
    <div role="radiogroup" aria-label={t('book.stepService')} className="grid gap-3 sm:grid-cols-2">
      {SERVICES.map((s) => {
        const active = s.key === value;
        return (
          <button
            key={s.key}
            role="radio"
            aria-checked={active}
            onClick={() => onChange(s.key)}
            className={`relative rounded-md border p-5 text-start transition-[border-color,background-color] duration-200 ${
              active ? 'border-brass bg-brass/[0.06]' : 'border-line bg-surface hover:border-control'
            }`}
          >
            <span className="flex items-baseline justify-between gap-3">
              <span className="text-[1.05rem] font-semibold">{t(`services.${s.key}.name`)}</span>
              <span className="font-display text-[1.35rem] tnum">{t('units.jod', { n: s.price })}</span>
            </span>
            <span className="mt-4 flex items-center gap-3 text-[0.85rem] text-muted">
              <DurationMeter minutes={s.durationMin} active={active} />
              <span className="tnum">{t('units.min', { n: s.durationMin })}</span>
            </span>
            {active && (
              <span className="absolute -top-2.5 end-4 grid size-5 place-items-center rounded-full bg-brass text-charcoal" aria-hidden="true">
                <Check size={13} strokeWidth={3} />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
