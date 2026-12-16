// node --env-file=.env src/seed.js  -> weekly hours + an admin account
process.env.TZ = process.env.SHOP_TIMEZONE || 'Asia/Amman';
import mongoose from 'mongoose';
import { Availability } from './models/Availability.js';
import { User } from './models/User.js';

await mongoose.connect(process.env.MONGO_URI);
const split = [{ start: '10:00', end: '14:00' }, { start: '16:00', end: '21:00' }];
for (let weekday = 0; weekday < 7; weekday++) {
  await Availability.updateOne(
    { kind: 'weekly', weekday },
    { $set: { isOpen: weekday !== 5, shifts: weekday === 5 ? [] : split } }, // closed Friday
    { upsert: true }
  );
}
const email = process.env.ADMIN_EMAIL || 'admin@barberflow.test';
if (!(await User.exists({ email }))) {
  const password = process.env.ADMIN_PASSWORD || 'change-me-now';
  await User.create({ name: 'Shop admin', email, role: 'admin', passwordHash: await User.hashPassword(password) });
  console.log(`Admin created: ${email}`);
}
console.log('Seed done');
await mongoose.disconnect();
