// Every time is shown in the shop's timezone, wherever the customer is.
export const SHOP_TZ = process.env.NEXT_PUBLIC_SHOP_TZ || 'Asia/Amman';

const f = (opts) => new Intl.DateTimeFormat('en-GB', { timeZone: SHOP_TZ, ...opts });
const hm = f({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const parts = f({ year: 'numeric', month: '2-digit', day: '2-digit' });

export const fmtTime = (d) => hm.format(new Date(d));
export const fmtDay = (d) => f({ weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(d));
export const fmtWeekdayShort = (d) => f({ weekday: 'short' }).format(new Date(d));
export const fmtMonthShort = (d) => f({ month: 'short' }).format(new Date(d));
export const hourOf = (d) => Number(fmtTime(d).slice(0, 2));

/** "YYYY-MM-DD" for a Date, in shop time. */
export function shopDateStr(d = new Date()) {
  const p = Object.fromEntries(parts.formatToParts(new Date(d)).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}`;
}

/** Noon on a shop date, safe for formatting the day without TZ drift. */
export const dateFromStr = (s) => new Date(`${s}T12:00:00Z`);
