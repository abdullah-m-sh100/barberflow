import mongoose from 'mongoose';

const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;

const rangeSchema = new mongoose.Schema(
  {
    start: { type: String, match: HHMM, required: true }, // "09:00" shop-local
    end: { type: String, match: HHMM, required: true },   // "13:00"
  },
  { _id: false }
);

/**
 * Two kinds of documents live here:
 *  - kind "weekly":   the regular schedule, one doc per weekday (0 = Sunday).
 *  - kind "override": a specific date that differs (holiday, short day).
 * An override always wins over the weekly rule for its date.
 */
const availabilitySchema = new mongoose.Schema(
  {
    kind: { type: String, enum: ['weekly', 'override'], required: true },
    weekday: { type: Number, min: 0, max: 6 },          // weekly only
    date: { type: String, match: /^\d{4}-\d{2}-\d{2}$/ }, // override only, "2026-12-24"
    isOpen: { type: Boolean, default: true },
    shifts: { type: [rangeSchema], default: [] },        // e.g. 10:00-14:00, 16:00-21:00
    note: { type: String, maxlength: 120 },
  },
  { timestamps: true }
);

availabilitySchema.index(
  { kind: 1, weekday: 1 },
  { unique: true, partialFilterExpression: { kind: 'weekly' } }
);
availabilitySchema.index(
  { kind: 1, date: 1 },
  { unique: true, partialFilterExpression: { kind: 'override' } }
);

export const Availability = mongoose.model('Availability', availabilitySchema);
