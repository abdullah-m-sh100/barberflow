'use client';
import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { api } from '@/lib/api';
import { shopDateStr, dateFromStr } from '@/lib/time';
import { useI18n } from '@/lib/i18n/I18nProvider';
import Button from '../ui/Button';
import Notice from '../ui/Notice';

const ORDER = [6, 0, 1, 2, 3, 4, 5]; // Saturday first, like the shop's week
const timeInput = 'h-10 min-w-0 flex-1 max-w-[136px] rounded-sm border border-control/60 bg-surface px-2.5 text-[0.92rem] tnum text-cream outline-none focus:border-brass';

function Toggle({ checked, onChange, label }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full border transition-colors ${checked ? 'border-brass bg-brass' : 'border-control bg-raised'}`}>
      <span className={`absolute top-[3px] size-4 rounded-full transition-[inset-inline-start] duration-200 ${checked ? 'start-[23px] bg-charcoal' : 'start-[3px] bg-cream/70'}`} />
    </button>
  );
}

function Shifts({ shifts, onChange }) {
  const { t } = useI18n();
  return (
    <div className="min-w-0 flex-1 space-y-2">
      {shifts.map((s, i) => (
        <div key={i} className="flex w-full max-w-[340px] items-center gap-1.5" dir="ltr">
          <input type="time" step={300} aria-label={t('admin.from')} value={s.start} onChange={(e) => onChange(shifts.map((x, j) => (j === i ? { ...x, start: e.target.value } : x)))} className={timeInput} />
          <span className="text-muted">–</span>
          <input type="time" step={300} aria-label={t('admin.until')} value={s.end} onChange={(e) => onChange(shifts.map((x, j) => (j === i ? { ...x, end: e.target.value } : x)))} className={timeInput} />
          {shifts.length > 1 && (
            <button type="button" onClick={() => onChange(shifts.filter((_, j) => j !== i))} aria-label={t('admin.removeShift')} className="grid size-10 place-items-center rounded-sm text-muted hover:text-danger">
              <Trash2 size={16} strokeWidth={1.6} />
            </button>
          )}
        </div>
      ))}
      {shifts.length < 4 && (
        <button type="button" onClick={() => onChange([...shifts, { start: '16:00', end: '20:00' }])} className="flex items-center gap-1.5 text-[0.85rem] text-brass hover:text-brass-hover">
          <Plus size={15} /> {t('admin.addShift')}
        </button>
      )}
    </div>
  );
}

export default function HoursEditor({ availability, onSaved }) {
  const { t, fmt, serverMsg } = useI18n();
  const [days, setDays] = useState(() =>
    ORDER.map((weekday) => {
      const w = availability.weekly.find((x) => x.weekday === weekday);
      return { weekday, isOpen: !!w?.isOpen, shifts: w?.shifts?.length ? w.shifts.map(({ start, end }) => ({ start, end })) : [{ start: '10:00', end: '14:00' }] };
    })
  );
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const [off, setOff] = useState({ date: '', closed: true, shifts: [{ start: '10:00', end: '14:00' }], note: '' });

  const update = (weekday, patch) => setDays((ds) => ds.map((d) => (d.weekday === weekday ? { ...d, ...patch } : d)));

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      await api('/admin/availability/weekly', { method: 'PUT', body: { days } });
      setMsg({ tone: 'success', text: t('admin.saved') });
      onSaved();
    } catch (err) {
      setMsg({ tone: 'error', text: serverMsg(err.fields ? Object.values(err.fields)[0]?.[0] ?? err.message : err.message) });
    } finally {
      setBusy(false);
    }
  }

  async function addOverride(e) {
    e.preventDefault();
    if (!off.date) return;
    setMsg(null);
    try {
      await api(`/admin/availability/overrides/${off.date}`, { method: 'PUT', body: { isOpen: !off.closed, shifts: off.closed ? [] : off.shifts, ...(off.note ? { note: off.note } : {}) } });
      setOff({ date: '', closed: true, shifts: [{ start: '10:00', end: '14:00' }], note: '' });
      onSaved();
    } catch (err) {
      setMsg({ tone: 'error', text: serverMsg(err.message) });
    }
  }

  async function removeOverride(date) {
    await api(`/admin/availability/overrides/${date}`, { method: 'DELETE' }).catch(() => {});
    onSaved();
  }

  return (
    <div className="grid gap-12 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <form onSubmit={save}>
        <h2 className="font-display text-[1.75rem]">{t('admin.hoursTitle')}</h2>
        <p className="mt-2 max-w-lg text-[0.95rem] text-muted">{t('admin.hoursBody')}</p>
        <ul className="mt-6 divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
          {days.map((d) => (
            <li key={d.weekday} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-start">
              <div className="flex w-44 shrink-0 items-center gap-3 sm:pt-2">
                <Toggle checked={d.isOpen} onChange={(v) => update(d.weekday, { isOpen: v })} label={t('admin.days')[d.weekday]} />
                <span className="font-medium">{t('admin.days')[d.weekday]}</span>
              </div>
              {d.isOpen ? <Shifts shifts={d.shifts} onChange={(s) => update(d.weekday, { shifts: s })} /> : <p className="text-muted sm:pt-2">{t('admin.closed')}</p>}
            </li>
          ))}
        </ul>
        {msg && <Notice tone={msg.tone} className="mt-5">{msg.text}</Notice>}
        <Button type="submit" disabled={busy} className="mt-5">{busy ? t('admin.saving') : t('admin.save')}</Button>
      </form>

      <section>
        <h2 className="font-display text-[1.75rem]">{t('admin.offTitle')}</h2>
        <p className="mt-2 text-[0.95rem] text-muted">{t('admin.offBody')}</p>
        <form onSubmit={addOverride} className="mt-6 space-y-4 rounded-lg border border-line bg-surface p-5">
          <label className="block">
            <span className="text-[0.85rem] font-medium">{t('admin.offDate')}</span>
            <input type="date" required min={shopDateStr()} value={off.date} onChange={(e) => setOff({ ...off, date: e.target.value })} className={`${timeInput} mt-2 block w-full max-w-none`} />
          </label>
          <div className="flex items-center gap-3">
            <Toggle checked={off.closed} onChange={(v) => setOff({ ...off, closed: v })} label={t('admin.offClosed')} />
            <span className="text-[0.92rem]">{t('admin.offClosed')}</span>
          </div>
          {!off.closed && <Shifts shifts={off.shifts} onChange={(s) => setOff({ ...off, shifts: s })} />}
          <label className="block">
            <span className="text-[0.85rem] font-medium">{t('admin.offNote')}</span>
            <input value={off.note} maxLength={120} placeholder={t('admin.offNotePh')} onChange={(e) => setOff({ ...off, note: e.target.value })} className={`${timeInput} mt-2 block w-full max-w-none placeholder:text-subtle`} />
          </label>
          <Button type="submit" variant="secondary" size="sm" disabled={!off.date}>{t('admin.offAdd')}</Button>
        </form>

        <ul className="mt-5 space-y-2">
          {availability.overrides.length === 0 && <li className="text-[0.9rem] text-muted">{t('admin.offNone')}</li>}
          {availability.overrides.map((o) => (
            <li key={o.date} className="flex items-center justify-between gap-3 rounded-sm border border-line px-4 py-3">
              <div className="min-w-0">
                <p className="font-medium">{fmt.day(dateFromStr(o.date))}</p>
                <p className="truncate text-[0.82rem] text-muted">
                  {o.isOpen ? <span dir="ltr" className="tnum">{o.shifts.map((s) => `${s.start}–${s.end}`).join(' · ')}</span> : t('admin.closed')}
                  {o.note ? ` · ${o.note}` : ''}
                </p>
              </div>
              <button onClick={() => removeOverride(o.date)} className="shrink-0 text-[0.85rem] text-danger hover:underline">{t('admin.offRemove')}</button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
