import { fmtTime, hourOf } from '@/lib/time';

const GROUPS = [
  { name: 'Morning', test: (h) => h < 12 },
  { name: 'Afternoon', test: (h) => h >= 12 && h < 17 },
  { name: 'Evening', test: (h) => h >= 17 },
];

export default function TimePicker({ slots, value, onChange }) {
  if (!slots) {
    return (
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
        {Array.from({ length: 12 }, (_, i) => <div key={i} className="h-10 animate-pulse rounded-md bg-line/60" />)}
      </div>
    );
  }
  if (!slots.length) {
    return (
      <p className="rounded-lg border border-dashed border-line px-4 py-6 text-center text-[0.95rem] text-muted">
        No free times left on this day. Pick another day above.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      {GROUPS.map((g) => {
        const list = slots.filter((s) => g.test(hourOf(s.startAt)));
        if (!list.length) return null;
        return (
          <div key={g.name}>
            <p className="mb-2.5 text-[0.85rem] text-muted">{g.name}</p>
            <ul className="grid grid-cols-4 gap-2 sm:grid-cols-6">
              {list.map((s, i) => {
                const active = value === s.startAt;
                return (
                  <li key={s.startAt} className="chip-in" style={{ animationDelay: `${Math.min(i, 12) * 25}ms` }}>
                    <button
                      onClick={() => onChange(active ? null : s.startAt)}
                      aria-pressed={active}
                      className={`h-10 w-full rounded-md border text-[0.9rem] font-medium tabular-nums transition-[background-color,border-color,color,transform] duration-150 active:scale-95 ${
                        active ? 'border-copper bg-copper text-white' : 'border-line bg-white hover:border-ink/30'
                      }`}
                    >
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
