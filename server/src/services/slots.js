import { Availability } from '../models/Availability.js';
import { Booking } from '../models/Booking.js';
import { SERVICES, SLOT_STEP_MIN } from '../config/services.js';

// All Date math here is shop-local: index.js sets process.env.TZ from
// SHOP_TIMEZONE before anything else runs.

const MIN = 60_000;
const OFFER_EVERY_MIN = 15;   // regular grid of offered start times
const LEAD_TIME_MIN = 15;     // can't book a chair that starts in < 15 min
const BOOKING_HORIZON_DAYS = 30;

export const toBlocks = (start, end) => {
  const out = [];
  for (let t = start.getTime(); t < end.getTime(); t += SLOT_STEP_MIN * MIN) {
    out.push(Math.floor(t / (SLOT_STEP_MIN * MIN)));
  }
  return out;
};

const atTime = (dateStr, hhmm) => {
  const [y, m, d] = dateStr.split('-').map(Number);
  const [h, mi] = hhmm.split(':').map(Number);
  return new Date(y, m - 1, d, h, mi, 0, 0);
};

export const dayBounds = (dateStr) => {
  const start = atTime(dateStr, '00:00');
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { start, end };
};

/** Working windows for one date: override > weekly rule > closed. */
export async function getWorkingWindows(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const weekday = new Date(y, m - 1, d).getDay();

  const rule =
    (await Availability.findOne({ kind: 'override', date: dateStr }).lean()) ??
    (await Availability.findOne({ kind: 'weekly', weekday }).lean());

  if (!rule || !rule.isOpen) return [];
  return rule.shifts
    .map((s) => ({ start: atTime(dateStr, s.start), end: atTime(dateStr, s.end) }))
    .filter((w) => w.end > w.start)
    .sort((a, b) => a.start - b.start);
}

/**
 * Start times a customer can pick for `serviceKey` on `dateStr`.
 * A start is offered when the full service duration fits inside one shift
 * and overlaps no confirmed booking. Besides the 15-minute grid we also
 * offer "right after the previous client" starts, so a 20-minute cut
 * ending at 10:20 doesn't leave a dead gap until 10:30.
 */
export async function getAvailableSlots(dateStr, serviceKey, now = new Date()) {
  const service = SERVICES[serviceKey];
  if (!service) throw Object.assign(new Error('Unknown service'), { status: 400 });

  const { start: dayStart, end: dayEnd } = dayBounds(dateStr);
  const horizon = new Date(now.getTime() + BOOKING_HORIZON_DAYS * 24 * 60 * MIN);
  if (dayEnd <= now || dayStart > horizon) return [];

  const windows = await getWorkingWindows(dateStr);
  if (!windows.length) return [];

  const booked = await Booking.find({
    status: 'confirmed',
    startAt: { $lt: dayEnd },
    endAt: { $gt: dayStart },
  })
    .select('startAt endAt')
    .sort({ startAt: 1 })
    .lean();

  const duration = service.durationMin * MIN;
  const earliest = now.getTime() + LEAD_TIME_MIN * MIN;
  const slots = [];

  for (const w of windows) {
    const candidates = new Set();
    for (let t = w.start.getTime(); t + duration <= w.end.getTime(); t += OFFER_EVERY_MIN * MIN) {
      candidates.add(t);
    }
    for (const b of booked) {
      const t = new Date(b.endAt).getTime();
      if (t >= w.start.getTime() && t + duration <= w.end.getTime()) candidates.add(t);
    }

    for (const t of [...candidates].sort((a, b) => a - b)) {
      if (t < earliest) continue;
      const end = t + duration;
      const clash = booked.some(
        (b) => t < new Date(b.endAt).getTime() && end > new Date(b.startAt).getTime()
      );
      if (!clash) slots.push({ startAt: new Date(t), endAt: new Date(end) });
    }
  }
  return slots;
}

/** Next N days with how many openings each has, for the calendar. */
export async function getOpenDays(serviceKey, days = 14, now = new Date()) {
  const dates = Array.from({ length: days }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() + i);
    return toDateStr(d);
  });
  return Promise.all(
    dates.map(async (date) => {
      const [windows, slots] = await Promise.all([
        getWorkingWindows(date),
        getAvailableSlots(date, serviceKey, now),
      ]);
      return { date, available: slots.length, closed: windows.length === 0 };
    })
  );
}

export const toDateStr = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
