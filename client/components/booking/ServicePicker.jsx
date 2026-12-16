import { SERVICES } from '@/lib/services';

export default function ServicePicker({ value, onChange }) {
  return (
    <div role="radiogroup" aria-label="Service" className="grid gap-3 sm:grid-cols-2">
      {SERVICES.map((s) => {
        const active = s.key === value;
        return (
          <button
            key={s.key}
            role="radio"
            aria-checked={active}
            onClick={() => onChange(s.key)}
            className={`group rounded-lg border bg-white p-4 text-left transition-[border-color,box-shadow] duration-200 ${
              active
                ? 'border-copper shadow-[0_0_0_3px_rgb(201_123_61/0.14)]'
                : 'border-line hover:border-ink/25 hover:shadow-soft'
            }`}
          >
            <span className="flex items-baseline justify-between gap-3">
              <span className="font-medium">{s.name}</span>
              <span className="font-display text-lg font-semibold tabular-nums">{s.price} JOD</span>
            </span>
            <span className="mt-3 flex items-center gap-3">
              <span className="flex flex-1 gap-[3px]" aria-hidden="true">
                {Array.from({ length: 7 }, (_, i) => (
                  <span
                    key={i}
                    className={`h-1 flex-1 rounded-[2px] transition-colors duration-300 ${
                      i < s.durationMin / 5 ? (active ? 'bg-copper' : 'bg-ink') : 'bg-line'
                    }`}
                  />
                ))}
              </span>
              <span className="text-[0.82rem] tabular-nums text-muted">{s.durationMin} min</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
