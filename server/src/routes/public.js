import { Router } from 'express';
import { z } from 'zod';
import { SERVICES } from '../config/services.js';
import { getAvailableSlots, getOpenDays } from '../services/slots.js';
import { validate } from '../middleware/validate.js';

const r = Router();
const serviceKey = z.enum(Object.keys(SERVICES));

// GET /api/services
r.get('/services', (_req, res) => res.json({ services: Object.values(SERVICES) }));

// GET /api/availability/days?service=haircut&days=14
r.get(
  '/availability/days',
  validate(z.object({ service: serviceKey, days: z.coerce.number().int().min(1).max(30).default(14) }), 'query'),
  async (req, res) => res.json({ days: await getOpenDays(req.valid.service, req.valid.days) })
);

// GET /api/availability/slots?service=haircut&date=2026-12-18
r.get(
  '/availability/slots',
  validate(z.object({ service: serviceKey, date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }), 'query'),
  async (req, res) =>
    res.json({ date: req.valid.date, slots: await getAvailableSlots(req.valid.date, req.valid.service) })
);

export default r;
