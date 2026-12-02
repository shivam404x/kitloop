import express from 'express';
import { z } from 'zod';
import { db, getDatabaseMode } from '../db/store.js';
import {
  CAMPUSES,
  CATEGORIES,
  CONDITIONS,
  LISTING_STATUSES,
} from '../config/constants.js';
import { requireAuth } from '../middleware/auth.js';
import { uploadListingImages } from '../middleware/upload.js';

const router = express.Router();
const campusSet = new Set(CAMPUSES.map((c) => c.id));

router.get('/meta', async (_req, res, next) => {
  try {
    const [listings, requests, users] = await Promise.all([
      db.listings.findAll(),
      db.requests.findAll(),
      db.users.findAll(),
    ]);

    const availableCount = listings.filter((l) => l.status === 'available').length;
    const demoCount = listings.filter((l) => l.isDemo).length;
    const freeCount = listings.filter((l) => l.isFree || l.price === 0).length;

    return res.json({
      campuses: CAMPUSES,
      categories: CATEGORIES,
      conditions: CONDITIONS,
      statuses: LISTING_STATUSES,
      stats: {
        totalListings: listings.length,
        availableListings: availableCount,
        demoListings: demoCount,
        freeListings: freeCount,
        totalRequests: requests.length,
        registeredStudents: users.length,
        storageMode: getDatabaseMode(),
      },
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/pilot-signups', async (req, res, next) => {
  try {
    const schema = z.object({
      name: z.string().trim().min(2, 'Please enter your name').max(80),
      email: z.string().trim().email('Please enter a valid campus or personal email'),
      campusId: z.string().refine((v) => campusSet.has(v), 'Please select a campus'),
      roleInterest: z.enum(['buyer', 'seller', 'both']).optional().default('both'),
      note: z.string().trim().max(500).optional().default(''),
    });

    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid signup' });
    }

    const signup = await db.pilotSignups.create(parsed.data);
    return res.status(201).json({ signup });
  } catch (err) {
    return next(err);
  }
});

router.post('/uploads', requireAuth, uploadListingImages.array('images', 3), (req, res) => {
  const files = req.files || [];
  if (files.length === 0) {
    return res.status(400).json({ error: 'Please select at least one image file.' });
  }
  const urls = files.map((file) => `/uploads/${file.filename}`);
  return res.status(201).json({ urls });
});

export default router;
