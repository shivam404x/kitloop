import express from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { db } from '../db/store.js';
import { CAMPUSES } from '../config/constants.js';
import { requireAuth, sanitizeUser, signToken } from '../middleware/auth.js';

const router = express.Router();
const campusIds = new Set(CAMPUSES.map((c) => c.id));

const registerSchema = z.object({
  displayName: z.string().trim().min(2, 'Display name must be at least 2 characters').max(80),
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters').max(100),
  campusId: z.string().refine((v) => campusIds.has(v), 'Please choose a valid participating campus'),
  department: z.string().trim().max(80).optional().default(''),
  yearOfStudy: z.string().trim().max(40).optional().default(''),
});

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

const DEMO_EMAILS = {
  seller: 'aarav.seller@campus.edu',
  buyer: 'priya.buyer@campus.edu',
  senior: 'rohan.senior@campus.edu',
  moderator: 'mod@kitloop.campus',
};

router.post('/register', async (req, res, next) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid input' });
    }

    const { displayName, email, password, campusId, department, yearOfStudy } = parsed.data;
    const existing = await db.users.findByEmail(email);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await db.users.create({
      displayName,
      email: email.toLowerCase(),
      passwordHash,
      campusId,
      role: 'student',
      department,
      yearOfStudy,
      savedListingIds: [],
    });

    const token = signToken(user);
    return res.status(201).json({ token, user: sanitizeUser(user) });
  } catch (err) {
    return next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid input' });
    }
    const { email, password } = parsed.data;
    const user = await db.users.findByEmail(email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const token = signToken(user);
    return res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    return next(err);
  }
});

router.post('/demo-login', async (req, res, next) => {
  try {
    const accountKey = String(req.body?.account || 'buyer').toLowerCase();
    const targetEmail = DEMO_EMAILS[accountKey];
    if (!targetEmail) {
      return res.status(400).json({ error: 'Unknown demo account preset.' });
    }
    const user = await db.users.findByEmail(targetEmail);
    if (!user) {
      return res.status(404).json({ error: 'Demo account is not seeded yet.' });
    }
    const token = signToken(user);
    return res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    return next(err);
  }
});

router.get('/me', requireAuth, async (req, res) => {
  return res.json({ user: req.user });
});

router.patch('/me', requireAuth, async (req, res, next) => {
  try {
    const schema = z.object({
      displayName: z.string().trim().min(2).max(80).optional(),
      campusId: z.string().refine((v) => campusIds.has(v), 'Invalid campus').optional(),
      department: z.string().trim().max(80).optional(),
      yearOfStudy: z.string().trim().max(40).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid update' });
    }
    const updated = await db.users.updateById(req.user.id, parsed.data);
    return res.json({ user: sanitizeUser(updated) });
  } catch (err) {
    return next(err);
  }
});

export default router;
