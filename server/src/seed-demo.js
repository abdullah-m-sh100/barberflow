// node --env-file=.env src/seed-demo.js [--reset]
// Fills this week and next with realistic demo bookings for the admin
// dashboard. Every booking goes through the real slot engine, so demo data
// never overlaps real bookings. Demo accounts use @demo.barberflow.test and
// can be removed with --reset.
process.env.TZ = process.env.SHOP_TIMEZONE || 'Asia/Amman';
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { User } from './models/User.js';
import { Booking } from './models/Booking.js';
import { SERVICES } from './config/services.js';
import { getAvailableSlots, toBlocks, toDateStr, dayBounds } from './services/slots.js';

const DOMAIN = 'demo.barberflow.test';
const NAMES = [
  ['Omar Haddad', '0791234501'], ['Yousef Nasser', '0781234502'], ['Karim Saleh', '0771234503'],
  ['Ahmad Khalil', '0791234504'], ['Laith Mansour', '0781234505'], ['Rami Odeh', '0771234506'],
  ['Zaid Qasem', '0791234507'], ['Tariq Awad', '0781234508'], ['Faris Hamdan', '0771234509'],
  ['Hamza Darwish', '0791234510'],
];

await mongoose.connect(process.env.MONGO_URI);

const demoUsers = await User.find({ email: new RegExp(`@${DOMAIN.replace(/\./g, '\\.')}$`) }, '_id');
await Booking.deleteMany({ user: { $in: demoUsers.map((u) => u._id) } });
if (process.argv.includes('--reset')) {
  await User.deleteMany({ _id: { $in: demoUsers.map((u) => u._id) } });
  console.log(`Removed ${demoUsers.length} demo accounts and their bookings.`);
  await mongoose.disconnect();
  process.exit(0);
}

const users = [];
for (const [i, [name, phone]] of NAMES.entries()) {
  const email = `client${i + 1}@${DOMAIN}`;
  users.push(
    (await User.findOne({ email })) ??
      (await User.create({ name, email, phone, role: 'customer', passwordHash: await User.hashPassword(crypto.randomUUID()) }))
  );
}

// Deterministic pseudo-random so reruns give the same picture.
let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// Week starts on Saturday (the shop's week); seed this week and next.
const today = new Date();
const back = (today.getDay() + 1) % 7;
const start = new Date(today.getFullYear(), today.getMonth(), today.getDate() - back);
const now = new Date();
let made = 0;
const finals = [];

for (let d = 0; d < 14; d++) {
  const date = toDateStr(new Date(start.getFullYear(), start.getMonth(), start.getDate() + d));
  // Past days: plan as if it were the morning of that day.
  const planAt = new Date(dayBounds(date).start.getTime() - 3_600_000);
  const target = 4 + Math.floor(rand() * 6);
  for (let n = 0; n < target; n++) {
    const key = rand() < 0.4 ? 'haircut_beard' : 'haircut';
    const slots = await getAvailableSlots(date, key, planAt);
    if (!slots.length) break;
    const { startAt } = slots[Math.floor(rand() * slots.length)];
    const svc = SERVICES[key];
    const endAt = new Date(startAt.getTime() + svc.durationMin * 60_000);
    const isPast = endAt < now;
    const roll = rand();
    const status = isPast ? (roll < 0.08 ? 'no_show' : roll < 0.16 ? 'cancelled' : 'completed') : roll < 0.08 ? 'cancelled' : 'confirmed';
    const user = users[Math.floor(rand() * users.length)];
    try {
      // Created as confirmed so later picks see it; final status applied below.
      const b = await Booking.create({
        user: user._id, service: key, startAt, endAt, durationMin: svc.durationMin, price: svc.price,
        blocks: toBlocks(startAt, endAt),
      });
      if (status !== 'confirmed') finals.push({ id: b._id, status, startAt });
      made++;
    } catch (e) {
      if (e.code !== 11000) throw e;
    }
  }
}
for (const f of finals) {
  await Booking.updateOne({ _id: f.id }, { $set: { status: f.status,
    ...(f.status === 'cancelled' ? { cancelledAt: new Date(f.startAt.getTime() - 86_400_000), cancelledBy: 'customer' } : {}) } });
}
console.log(`Demo data: ${users.length} clients, ${made} bookings across 2 weeks from ${toDateStr(start)}.`);
await mongoose.disconnect();
