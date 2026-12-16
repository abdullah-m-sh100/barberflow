import { Router } from 'express';
import { z } from 'zod';
import { Booking } from '../models/Booking.js';
import { Availability } from '../models/Availability.js';
import { SERVICES } from '../config/services.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { dayBounds, toDateStr } from '../services/slots.js';
import { sendBookingCancelled } from '../services/mailer.js';

const r = Router();
r.use(requireAuth, requireAdmin);

const dateStr = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const hhmm = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const shifts = z
  .array(z.object({ start: hhmm, end: hhmm }))
  .max(4)
  .refine((a) => a.every((s) => s.start < s.end), 'Each shift must end after it starts');

const weekRange = (weekStart) => {
  const { start } = dayBounds(weekStart);
  const end = new Date(start);
  end.setDate(end.getDate() + 7);
  return { start, end };
};

// GET /api/admin/bookings?weekStart=2026-12-13
r.get('/bookings', validate(z.object({ weekStart: dateStr }), 'query'), async (req, res) => {
  const { start, end } = weekRange(req.valid.weekStart);
  const bookings = await Booking.find({ startAt: { $gte: start, $lt: end } })
    .populate('user', 'name email phone')
    .sort({ startAt: 1 });
  res.json({ bookings });
});

// GET /api/admin/stats?weekStart=2026-12-13
r.get('/stats', validate(z.object({ weekStart: dateStr }), 'query'), async (req, res) => {
  const { start, end } = weekRange(req.valid.weekStart);
  const [row] = await Booking.aggregate([
    { $match: { startAt: { $gte: start, $lt: end } } },
    {
      $group: {
        _id: null,
        total: { $sum: { $cond: [{ $ne: ['$status', 'cancelled'] }, 1, 0] } },
        cancelled: { $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] } },
        revenue: { $sum: { $cond: [{ $in: ['$status', ['confirmed', 'completed']] }, '$price', 0] } },
        minutes: { $sum: { $cond: [{ $ne: ['$status', 'cancelled'] }, '$durationMin', 0] } },
        beard: { $sum: { $cond: [{ $and: [{ $eq: ['$service', 'haircut_beard'] }, { $ne: ['$status', 'cancelled'] }] }, 1, 0] } },
      },
    },
  ]);
  const today = dayBounds(toDateStr(new Date()));
  const todayCount = await Booking.countDocuments({
    status: 'confirmed', startAt: { $gte: today.start, $lt: today.end },
  });
  res.json({
    weekStart: req.valid.weekStart,
    bookings: row?.total ?? 0,
    cancelled: row?.cancelled ?? 0,
    expectedRevenue: row?.revenue ?? 0,
    chairHours: Math.round(((row?.minutes ?? 0) / 60) * 10) / 10,
    beardShare: row?.total ? Math.round((row.beard / row.total) * 100) : 0,
    today: todayCount,
  });
});

// PATCH /api/admin/bookings/:id/status  { status: completed|no_show|cancelled }
r.patch(
  '/bookings/:id/status',
  validate(z.object({ status: z.enum(['completed', 'no_show', 'cancelled']) })),
  async (req, res) => {
    const booking = await Booking.findById(req.params.id).populate('user', 'name email');
    if (!booking) return res.status(404).json({ error: 'Booking not found.' });
    booking.status = req.valid.status;
    if (req.valid.status === 'cancelled') {
      booking.cancelledAt = new Date();
      booking.cancelledBy = 'admin';
    }
    await booking.save();
    if (req.valid.status === 'cancelled') sendBookingCancelled(booking.user, booking, SERVICES[booking.service]);
    res.json({ booking });
  }
);

// GET /api/admin/availability -> weekly rules + upcoming overrides
r.get('/availability', async (_req, res) => {
  const [weekly, overrides] = await Promise.all([
    Availability.find({ kind: 'weekly' }).sort({ weekday: 1 }),
    Availability.find({ kind: 'override', date: { $gte: toDateStr(new Date()) } }).sort({ date: 1 }),
  ]);
  res.json({ weekly, overrides });
});

// PUT /api/admin/availability/weekly  { days: [{ weekday, isOpen, shifts }] }
r.put(
  '/availability/weekly',
  validate(z.object({
    days: z.array(z.object({ weekday: z.number().int().min(0).max(6), isOpen: z.boolean(), shifts })).min(1).max(7),
  })),
  async (req, res) => {
    await Availability.bulkWrite(
      req.valid.days.map((d) => ({
        updateOne: {
          filter: { kind: 'weekly', weekday: d.weekday },
          update: { $set: { isOpen: d.isOpen, shifts: d.isOpen ? d.shifts : [] } },
          upsert: true,
        },
      }))
    );
    res.json({ weekly: await Availability.find({ kind: 'weekly' }).sort({ weekday: 1 }) });
  }
);

// PUT /api/admin/availability/overrides/:date  { isOpen, shifts, note }
r.put(
  '/availability/overrides/:date',
  validate(z.object({ isOpen: z.boolean(), shifts: shifts.default([]), note: z.string().max(120).optional() })),
  async (req, res) => {
    const date = dateStr.parse(req.params.date);
    const override = await Availability.findOneAndUpdate(
      { kind: 'override', date },
      { $set: { ...req.valid, shifts: req.valid.isOpen ? req.valid.shifts : [] } },
      { upsert: true, new: true }
    );
    res.json({ override });
  }
);

// DELETE /api/admin/availability/overrides/:date
r.delete('/availability/overrides/:date', async (req, res) => {
  await Availability.deleteOne({ kind: 'override', date: req.params.date });
  res.status(204).end();
});

export default r;
