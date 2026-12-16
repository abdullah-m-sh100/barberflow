import { useI18n } from '@/lib/i18n/I18nProvider';
import Skeleton from '../ui/Skeleton';

export default function StatCards({ stats }) {
  const { t, fmt } = useI18n();
  if (!stats) return <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-[118px] rounded-lg" />)}</div>;
  const cards = [
    { label: t('admin.stats.bookings'), value: fmt.num(stats.bookings), note: t('admin.stats.cancelled', { n: fmt.num(stats.cancelled) }) },
    { label: t('admin.stats.today'), value: fmt.num(stats.today) },
    { label: t('admin.stats.revenue'), value: t('units.jod', { n: fmt.num(stats.expectedRevenue) }), accent: true },
    { label: t('admin.stats.chairHours'), value: fmt.num(stats.chairHours), note: t('admin.stats.beard', { n: fmt.num(stats.beardShare) }) },
  ];
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line xl:grid-cols-4">
      {cards.map((c) => (
        <div key={c.label} className="bg-surface p-5">
          <dt className="text-[0.82rem] text-muted">{c.label}</dt>
          <dd className={`mt-2 font-display text-[2rem] leading-none tnum ${c.accent ? 'text-brass' : ''}`}>{c.value}</dd>
          {c.note && <dd className="mt-2 text-[0.8rem] text-subtle">{c.note}</dd>}
        </div>
      ))}
    </dl>
  );
}
