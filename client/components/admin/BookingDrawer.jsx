'use client';
import { useEffect, useRef, useState } from 'react';
import { X, Mail, Phone } from 'lucide-react';
import { fmtTime } from '@/lib/time';
import { useI18n } from '@/lib/i18n/I18nProvider';
import Notice from '../ui/Notice';
import { buttonClass } from '../ui/Button';

export const STATUS_STYLE = {
  confirmed: 'border-brass/50 text-brass',
  completed: 'border-success/40 text-success',
  no_show: 'border-danger/40 text-danger',
  cancelled: 'border-line border-dashed text-muted',
};

export function StatusBadge({ status }) {
  const { t } = useI18n();
  return <span className={`inline-flex rounded-sm border px-2 py-0.5 text-[0.78rem] font-medium ${STATUS_STYLE[status]}`}>{t(`admin.status.${status}`)}</span>;
}

/** Side drawer with a booking's details and the actions the shop can take. */
export default function BookingDrawer({ booking, onClose, onStatus }) {
  const { t, fmt, serverMsg } = useI18n();
  const ref = useRef(null);
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const d = ref.current;
    if (booking && !d.open) d.showModal();
    if (!booking && d.open) d.close();
    setAsking(false);
    setError('');
  }, [booking]);

  async function set(status) {
    setBusy(true);
    setError('');
    try {
      await onStatus(booking, status);
      onClose();
    } catch (e) {
      setError(serverMsg(e.message));
    } finally {
      setBusy(false);
    }
  }

  const b = booking;
  const started = b && new Date(b.startAt).getTime() <= Date.now() + 15 * 60_000;
  const future = b && new Date(b.startAt).getTime() > Date.now();

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-0 ms-auto h-dvh max-h-dvh w-full max-w-[420px] border-s border-line bg-raised p-0 text-cream backdrop:bg-black/60"
    >
      {b && (
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-line px-6 py-5">
            <h2 className="font-display text-[1.4rem]">{t('admin.details')}</h2>
            <button onClick={onClose} aria-label={t('nav.close')} className="-me-2 grid size-10 place-items-center rounded-sm text-muted hover:text-cream">
              <X size={20} strokeWidth={1.6} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-6">
            <p className="font-display text-[2.4rem] leading-none tnum" dir="ltr" style={{ textAlign: 'start' }}>
              {fmtTime(b.startAt)} <span className="text-[1.2rem] text-muted">– {fmtTime(b.endAt)}</span>
            </p>
            <p className="mt-2 text-cream/80">{fmt.day(b.startAt)}</p>
            <div className="mt-4"><StatusBadge status={b.status} /></div>

            <dl className="mt-8 divide-y divide-line border-y border-line text-[0.94rem]">
              <Row k={t('admin.client')} v={b.user?.name ?? '—'} />
              <Row
                k={t('admin.contact')}
                v={
                  <span className="flex flex-col items-end gap-1.5">
                    {b.user?.email && <a href={`mailto:${b.user.email}`} dir="ltr" className="flex items-center gap-1.5 hover:text-brass"><Mail size={14} aria-hidden="true" />{b.user.email}</a>}
                    {b.user?.phone && <a href={`tel:${b.user.phone}`} dir="ltr" className="flex items-center gap-1.5 tnum hover:text-brass"><Phone size={14} aria-hidden="true" />{b.user.phone}</a>}
                  </span>
                }
              />
              <Row k={t('admin.service')} v={`${t(`services.${b.service}.name`)} · ${t('units.min', { n: b.durationMin })}`} />
              <Row k={t('admin.price')} v={<span className="tnum text-brass">{t('units.jod', { n: b.price })}</span>} />
            </dl>
            {error && <Notice tone="error" className="mt-6">{error}</Notice>}
          </div>

          {b.status === 'confirmed' && (
            <div className="border-t border-line px-6 py-5">
              {asking ? (
                <div className="animate-rise space-y-3">
                  <p className="text-[0.9rem] text-danger">{t('admin.cancelAsk')}</p>
                  <div className="flex gap-2">
                    <button onClick={() => setAsking(false)} disabled={busy} className={buttonClass('secondary', 'md', 'flex-1')}>{t('admin.keep')}</button>
                    <button onClick={() => set('cancelled')} disabled={busy} className={buttonClass('danger', 'md', 'flex-1')}>{busy ? t('admin.saving') : t('admin.cancelBooking')}</button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {started && (
                    <div className="flex gap-2">
                      <button onClick={() => set('completed')} disabled={busy} className={buttonClass('primary', 'md', 'flex-1')}>{t('admin.markDone')}</button>
                      <button onClick={() => set('no_show')} disabled={busy} className={buttonClass('secondary', 'md', 'flex-1')}>{t('admin.markNoShow')}</button>
                    </div>
                  )}
                  {future && <button onClick={() => setAsking(true)} className={buttonClass('dangerText', 'md', 'w-full')}>{t('admin.cancelBooking')}</button>}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}

function Row({ k, v }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3.5">
      <dt className="shrink-0 text-muted">{k}</dt>
      <dd className="min-w-0 text-end">{v}</dd>
    </div>
  );
}
