import { Router } from 'express';
import { z } from 'zod';
import { User } from '../models/User.js';
import { signToken, requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const r = Router();

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name.').max(80, 'Keep it under 80 characters.'),
  email: z.string().trim().email('Enter an email like name@example.com.'),
  phone: z.string().trim().regex(/^\+?[\d\s-]{7,20}$/, 'Enter a phone number with digits only.').optional(),
  password: z.string().min(8, 'Use at least 8 characters.').max(100),
});

const loginSchema = z.object({
  email: z.string().trim().email('Enter an email like name@example.com.'),
  password: z.string().min(1, 'Enter your password.'),
});

// POST /api/auth/register
r.post('/register', validate(registerSchema), async (req, res) => {
  const { name, email, phone, password } = req.valid;
  if (await User.exists({ email: email.toLowerCase() })) {
    return res.status(409).json({ error: 'An account with this email already exists. Sign in instead.' });
  }
  const user = await User.create({ name, email, phone, passwordHash: await User.hashPassword(password) });
  res.status(201).json({ token: signToken(user), user });
});

// POST /api/auth/login
r.post('/login', validate(loginSchema), async (req, res) => {
  const { email, password } = req.valid;
  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
  if (!user || !(await user.checkPassword(password))) {
    return res.status(401).json({ error: 'Email or password is incorrect.' });
  }
  res.json({ token: signToken(user), user });
});

// GET /api/auth/me
r.get('/me', requireAuth, (req, res) => res.json({ user: req.user }));

export default r;
