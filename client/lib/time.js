// Every time is shown in the shop's timezone, wherever the customer is.
export const SHOP_TZ = process.env.NEXT_PUBLIC_SHOP_TZ || 'Asia/Amman';

// Arabic UI keeps Latin digits for times and prices (common in Jordan and
// easier to scan in mixed-script lines).
const INTL = { en: 'en-GB', ar: 'ar-JO-u-nu-latn' };

const parts = new Intl.DateTimeFormat('en-GB', { timeZone: SHOP_TZ, year: 'numeric', month: '2-digit', day: '2-digit' });

/** "YYYY-MM-DD" for a Date, in shop time. */
export function shopDateStr(d = new Date()) {
  const p = Object.fromEntries(parts.formatToParts(new Date(d)).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}`;
}

/** Noon UTC on a shop date: safe for formatting that day without TZ drift. */
export const dateFromStr = (s) => new Date(`${s}T12:00:00Z`);

const hmFmt = new Intl.DateTimeFormat('en-GB', { timeZone: SHOP_TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
export const fmtTime = (d) => hmFmt.format(new Date(d));
export const hourOf = (d) => Number(fmtTime(d).slice(0, 2));
export const minutesOfDay = (d) => { const [h, m] = fmtTime(d).split(':').map(Number); return h * 60 + m; };

export function makeFormatters(locale) {
  const tag = INTL[locale] ?? INTL.en;
  const f = (opts) => new Intl.DateTimeFormat(tag, { timeZone: SHOP_TZ, ...opts });
  const day = f({ weekday: 'long', day: 'numeric', month: 'long' });
  const dayShort = f({ weekday: 'short', day: 'numeric', month: 'short' });
  const weekdayShort = f({ weekday: 'short' });
  const weekdayLong = f({ weekday: 'long' });
  const monthLong = f({ month: 'long' });
  const monthShort = f({ month: 'short' });
  const dayNum = f({ day: 'numeric' });
  const num = new Intl.NumberFormat(tag);
  return {
    time: fmtTime,
    day: (d) => day.format(new Date(d)),
    dayShort: (d) => dayShort.format(new Date(d)),
    weekdayShort: (d) => weekdayShort.format(new Date(d)),
    weekdayLong: (d) => weekdayLong.format(new Date(d)),
    month: (d) => monthLong.format(new Date(d)),
    monthShort: (d) => monthShort.format(new Date(d)),
    dayNum: (d) => dayNum.format(new Date(d)),
    num: (n) => num.format(n),
  };
}
