import { Router } from 'express';
import { z } from 'zod';
import { Booking } from '../models/Booking.js';
import { SERVICES } from '../config/services.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { getAvailableSlots, toBlocks, toDateStr } from '../services/slots.js';
import { sendBookingConfirmed, sendBookingCancelled } from '../services/mailer.js';

const r = Router();
r.use(requireAuth);

const MAX_UPCOMING = 2;
const CANCEL_CUTOFF_MIN = 60;

const createSchema = z.object({
  service: z.enum(Object.keys(SERVICES)),
  startAt: z.coerce.date(),
  note: z.string().max(200).optional(),
});

// POST /api/bookings
r.post('/', validate(createSchema), async (req, res) => {
  const { service: key, startAt, note } = req.valid;
  const service = SERVICES[key];

  const upcoming = await Booking.countDocuments({
    user: req.user._id, status: 'confirmed', startAt: { $gt: new Date() },
  });
  if (upcoming >= MAX_UPCOMING) {
    return res.status(409).json({ error: `You already have ${MAX_UPCOMING} upcoming bookings. Cancel one to book another.` });
  }

  // 1) Business rules: the start must be one we would actually offer
  //    (inside working hours, not in the past, free right now).
  const offered = await getAvailableSlots(toDateStr(startAt), key);
  if (!offered.some((s) => s.startAt.getTime() === startAt.getTime())) {
    return res.status(409).json({ error: 'That time is no longer available. Pick another slot.' });
  }

  // 2) Race safety: the unique index on `blocks` is the final judge.
  const endAt = new Date(startAt.getTime() + service.durationMin * 60_000);
  try {
    const booking = await Booking.create({
      user: req.user._id,
      service: key,
      startAt,
      endAt,
      durationMin: service.durationMin,
      price: service.price,
      blocks: toBlocks(startAt, endAt),
      note,
    });
    sendBookingConfirmed(req.user, booking, service);
    res.status(201).json({ booking });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'Someone booked that time a moment ago. Pick another slot.' });
    }
    throw err;
  }
});

// GET /api/bookings/me?scope=upcoming|past
r.get('/me', async (req, res) => {
  const now = new Date();
  const upcoming = req.query.scope !== 'past';
  const bookings = await Booking.find({
    user: req.user._id,
    ...(upcoming
      ? { status: 'confirmed', startAt: { $gte: now } }
      : { $or: [{ startAt: { $lt: now } }, { status: { $ne: 'confirmed' } }] }),
  })
    .sort({ startAt: upcoming ? 1 : -1 })
    .limit(50);
  res.json({ bookings });
});

// PATCH /api/bookings/:id/cancel
r.patch('/:id/cancel', async (req, res) => {
  const booking = await Booking.findOne({ _id: req.params.id, user: req.user._id });
  if (!booking) return res.status(404).json({ error: 'Booking not found.' });
  if (booking.status !== 'confirmed') return res.status(409).json({ error: 'This booking is already closed.' });
  if (booking.startAt.getTime() - Date.now() < CANCEL_CUTOFF_MIN * 60_000) {
    return res.status(409).json({ error: 'Bookings can be cancelled up to 1 hour before. Call the shop instead.' });
  }
  booking.status = 'cancelled';
  booking.cancelledAt = new Date();
  booking.cancelledBy = 'customer';
  await booking.save();
  sendBookingCancelled(req.user, booking, SERVICES[booking.service]);
  res.json({ booking });
});

export default r;
