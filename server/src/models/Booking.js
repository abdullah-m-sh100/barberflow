import mongoose from 'mongoose';
import { SERVICES } from '../config/services.js';

/**
 * Double-booking protection
 * -------------------------
 * Every booking stores `blocks`: the 5-minute grid cells it occupies
 * (epoch-minutes / 5). A UNIQUE multikey index on `blocks`, limited to
 * confirmed bookings, means MongoDB itself rejects any insert whose time
 * overlaps a confirmed booking, even when two requests arrive at the same
 * millisecond. No locks, no transactions; the losing request gets E11000.
 * Cancelling flips status, which drops the doc out of the partial index and
 * frees the cells.
 */
const bookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    service: { type: String, enum: Object.keys(SERVICES), required: true },
    startAt: { type: Date, required: true },
    endAt: { type: Date, required: true },
    // Snapshots so changing the price list never rewrites history.
    durationMin: { type: Number, required: true },
    price: { type: Number, required: true },
    status: {
      type: String,
      enum: ['confirmed', 'cancelled', 'completed', 'no_show'],
      default: 'confirmed',
      index: true,
    },
    blocks: { type: [Number], required: true },
    note: { type: String, maxlength: 200 },
    cancelledAt: Date,
    cancelledBy: { type: String, enum: ['customer', 'admin'] },
  },
  { timestamps: true }
);

bookingSchema.index(
  { blocks: 1 },
  { unique: true, partialFilterExpression: { status: 'confirmed' } }
);
bookingSchema.index({ startAt: 1, status: 1 });

bookingSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.blocks;
    delete ret.__v;
    return ret;
  },
});

export const Booking = mongoose.model('Booking', bookingSchema);
