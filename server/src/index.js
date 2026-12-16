// Shop-local time for every Date in the process. Must run before any Date use.
process.env.TZ = process.env.SHOP_TIMEZONE || 'Asia/Amman';

import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';
import authRoutes from './routes/auth.js';
import publicRoutes from './routes/public.js';
import bookingRoutes from './routes/bookings.js';
import adminRoutes from './routes/admin.js';

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: '20kb' }));

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api', publicRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/admin', adminRoutes);

app.use((_req, res) => res.status(404).json({ error: 'Route not found.' }));
// Express 5 forwards rejected promises here automatically.
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.status ? err.message : 'Something went wrong on our side. Try again.' });
});

const port = process.env.PORT || 4000;
await connectDB(process.env.MONGO_URI);
app.listen(port, () => console.log(`API on http://localhost:${port}`));
