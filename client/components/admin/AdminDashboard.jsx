'use client';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CalendarRange, Clock3 } from 'lucide-react';
import { api } from '@/lib/api';
import { useSession } from '@/lib/session';
import { useI18n } from '@/lib/i18n/I18nProvider';
import Skeleton from '../ui/Skeleton';
import Notice from '../ui/Notice';
import Button from '../ui/Button';
import Schedule from './Schedule';
import HoursEditor from './HoursEditor';

export default function AdminDashboard() {
  const { t } = useI18n();
  const router = useRouter();
  const { session, ready } = useSession();
  const [tab, setTab] = useState('schedule');
  const [availability, setAvailability] = useState(null);
  const isAdmin = session?.user?.role === 'admin';

  useEffect(() => {
    if (ready && !session) router.replace('/login?next=/admin');
  }, [ready, session, router]);

  const loadAvailability = useCallback(() => api('/admin/availability').then(setAvailability).catch(() => {}), []);
  useEffect(() => { if (isAdmin) loadAvailability(); }, [isAdmin, loadAvailability]);

  if (!ready || !session) return <Skeleton className="h-96 rounded-lg" />;
  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <Notice tone="info">{t('admin.adminOnly')}</Notice>
        <Button href="/" variant="secondary" className="mt-6">{t('notFound.cta')}</Button>
      </div>
    );
  }

  const tabs = [
    { key: 'schedule', label: t('admin.overview'), icon: CalendarRange },
    { key: 'hours', label: t('admin.hoursTab'), icon: Clock3 },
  ];

  return (
    <div className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-10">
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <h1 className="font-display text-[2.25rem] leading-tight">{t('admin.title')}</h1>
        <nav role="tablist" className="mt-6 flex gap-1 rounded-md border border-line bg-navy p-1 lg:flex-col">
          {tabs.map(({ key, label, icon: Icon }) => (
            <button key={key} role="tab" aria-selected={tab === key} onClick={() => setTab(key)}
              className={`flex flex-1 items-center gap-2.5 rounded-sm px-3.5 py-2.5 text-[0.92rem] transition-colors ${tab === key ? 'bg-navy-raised text-brass' : 'text-cream/75 hover:text-cream'}`}>
              <Icon size={17} strokeWidth={1.6} aria-hidden="true" /> {label}
            </button>
          ))}
        </nav>
      </aside>
      <div className="min-w-0">
        {tab === 'schedule' ? (
          <Schedule availability={availability} />
        ) : availability ? (
          <HoursEditor key={JSON.stringify(availability)} availability={availability} onSaved={loadAvailability} />
        ) : (
          <Skeleton className="h-96 rounded-lg" />
        )}
      </div>
    </div>
  );
}
