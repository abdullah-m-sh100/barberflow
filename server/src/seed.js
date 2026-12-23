// node --env-file=.env src/seed.js  -> weekly hours + an admin account
// Safe to run on every start: it only adds what is missing, so hours edited in
// the admin dashboard are never overwritten.
process.env.TZ = process.env.SHOP_TIMEZONE || 'Asia/Amman';
import mongoose from 'mongoose';
import { Availability } from './models/Availability.js';
import { User } from './models/User.js';

if (process.env.NODE_ENV === 'production' && !process.env.ADMIN_PASSWORD) {
  console.error('Set ADMIN_PASSWORD before seeding in production.');
  process.exit(1);
}

await mongoose.connect(process.env.MONGO_URI);
const split = [{ start: '10:00', end: '14:00' }, { start: '16:00', end: '21:00' }];
for (let weekday = 0; weekday < 7; weekday++) {
  if (await Availability.exists({ kind: 'weekly', weekday })) continue;
  await Availability.create({
    kind: 'weekly', weekday, isOpen: weekday !== 5, shifts: weekday === 5 ? [] : split, // closed Friday
  });
}
const email = process.env.ADMIN_EMAIL || 'admin@barberflow.test';
if (!(await User.exists({ email }))) {
  const password = process.env.ADMIN_PASSWORD || 'change-me-now';
  await User.create({ name: 'Shop admin', email, role: 'admin', passwordHash: await User.hashPassword(password) });
  console.log(`Admin created: ${email}`);
}
console.log('Seed done');
await mongoose.disconnect();
