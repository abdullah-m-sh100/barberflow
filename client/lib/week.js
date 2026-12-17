import { dateFromStr, shopDateStr } from './time';

const DAY = 86_400_000;
export const addDays = (dateStr, n) => new Date(dateFromStr(dateStr).getTime() + n * DAY).toISOString().slice(0, 10);

/** The shop's week starts on Saturday. */
export function weekStartOf(dateStr = shopDateStr()) {
  const back = (dateFromStr(dateStr).getUTCDay() + 1) % 7;
  return addDays(dateStr, -back);
}
export const weekDates = (start) => Array.from({ length: 7 }, (_, i) => addDays(start, i));
export const weekdayOf = (dateStr) => dateFromStr(dateStr).getUTCDay();
export const toMin = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };

/** Shifts for a date: a dated override wins over the weekly rule. */
export function shiftsFor(dateStr, availability) {
  if (!availability) return null;
  const o = availability.overrides.find((x) => x.date === dateStr);
  const rule = o ?? availability.weekly.find((w) => w.weekday === weekdayOf(dateStr));
  return rule?.isOpen ? rule.shifts : [];
}
