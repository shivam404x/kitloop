import express from 'express';
import { z } from 'zod';
import { db } from '../db/store.js';
import { CAMPUSES, CATEGORIES, CONDITIONS, LISTING_STATUSES } from '../config/constants.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';

const router = express.Router();

const categorySet = new Set(CATEGORIES.map((c) => c.id));
const conditionSet = new Set(CONDITIONS.map((c) => c.id));
const campusSet = new Set(CAMPUSES.map((c) => c.id));
const statusSet = new Set(LISTING_STATUSES);

const createListingSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(120),
  category: z.string().refine((v) => categorySet.has(v), 'Please select a valid category'),
  condition: z.string().refine((v) => conditionSet.has(v), 'Condition is required'),
  conditionNotes: z.string().trim().max(240).optional().default(''),
  price: z.coerce.number().min(0, 'Price cannot be negative').max(100000),
  isFree: z.boolean().optional().default(false),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(1500),
  handoverPoint: z.string().trim().min(3, 'Please specify a public campus handover point').max(120),
  campusId: z.string().refine((v) => campusSet.has(v), 'Please select a valid campus').optional(),
  imageUrls: z.array(z.string().trim().max(500)).max(3).optional().default([]),
});

const updateListingSchema = z.object({
  title: z.string().trim().min(3).max(120).optional(),
  category: z.string().refine((v) => categorySet.has(v), 'Invalid category').optional(),
  condition: z.string().refine((v) => conditionSet.has(v), 'Invalid condition').optional(),
  conditionNotes: z.string().trim().max(240).optional(),
  price: z.coerce.number().min(0).max(100000).optional(),
  isFree: z.boolean().optional(),
  description: z.string().trim().min(10).max(1500).optional(),
  handoverPoint: z.string().trim().min(3).max(120).optional(),
  imageUrls: z.array(z.string().trim().max(500)).max(3).optional(),
  status: z.string().refine((v) => statusSet.has(v), 'Invalid listing status').optional(),
});

async function attachSellers(listings) {
  const users = await db.users.findAll();
  const userMap = new Map(
    users.map((u) => [
      u.id,
      {
        id: u.id,
        displayName: u.displayName,
        campusId: u.campusId,
        department: u.department,
        yearOfStudy: u.yearOfStudy,
      },
    ])
  );

  return listings.map((listing) => ({
    ...listing,
    seller: userMap.get(listing.sellerId) || {
      id: listing.sellerId,
      displayName: 'Campus Student',
      campusId: listing.campusId,
      department: '',
      yearOfStudy: '',
    },
  }));
}

router.get('/saved/me', requireAuth, async (req, res, next) => {
  try {
    const savedIds = req.user.savedListingIds || [];
    if (savedIds.length === 0) {
      return res.json({ listings: [] });
    }
    const items = await db.listings.findAll({ ids: savedIds });
    const enriched = await attachSellers(items);
    return res.json({ listings: enriched });
  } catch (err) {
    return next(err);
  }
});

router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const {
      q,
      category,
      condition,
      campusId,
      status,
      sellerId,
      freeOnly,
      minPrice,
      maxPrice,
      sort,
    } = req.query;

    const listings = await db.listings.findAll({
      q,
      category,
      condition,
      campusId,
      status,
      sellerId,
      freeOnly,
      minPrice,
      maxPrice,
      sort,
    });

    const enriched = await attachSellers(listings);
    return res.json({ listings: enriched });
  } catch (err) {
    return next(err);
  }
});

router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const listing = await db.listings.findById(req.params.id);
    if (!listing) {
      return res.status(404).json({ error: 'Listing not found.' });
    }
    const [enriched] = await attachSellers([listing]);
    const requests = await db.requests.findAll({ listingId: listing.id });
    return res.json({
      listing: enriched,
      requestCount: requests.length,
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const parsed = createListingSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid listing data' });
    }
    const payload = parsed.data;
    const effectivePrice = payload.isFree ? 0 : payload.price;
    const isFree = payload.isFree || effectivePrice === 0;

    const created = await db.listings.create({
      sellerId: req.user.id,
      campusId: payload.campusId || req.user.campusId,
      title: payload.title,
      category: payload.category,
      condition: payload.condition,
      conditionNotes: payload.conditionNotes || '',
      price: effectivePrice,
      isFree,
      description: payload.description,
      handoverPoint: payload.handoverPoint,
      imageUrls: payload.imageUrls?.length ? payload.imageUrls : ['/demo-images/placeholder-item.svg'],
      status: 'available',
      isDemo: false,
    });

    const [enriched] = await attachSellers([created]);
    return res.status(201).json({ listing: enriched });
  } catch (err) {
    return next(err);
  }
});

router.patch('/:id', requireAuth, async (req, res, next) => {
  try {
    const existing = await db.listings.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Listing not found.' });
    }

    const isOwner = existing.sellerId === req.user.id;
    const isModerator = req.user.role === 'moderator';
    if (!isOwner && !isModerator) {
      return res.status(403).json({ error: 'Only the seller can edit or update this listing.' });
    }

    const parsed = updateListingSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid update payload' });
    }

    const patch = { ...parsed.data };
    if (patch.isFree === true) {
      patch.price = 0;
    } else if (patch.price !== undefined) {
      patch.isFree = patch.price === 0;
    }

    const updated = await db.listings.updateById(existing.id, patch);
    const [enriched] = await attachSellers([updated]);
    return res.json({ listing: enriched });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const existing = await db.listings.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Listing not found.' });
    }
    if (existing.sellerId !== req.user.id && req.user.role !== 'moderator') {
      return res.status(403).json({ error: 'Only the seller or a moderator can remove this listing.' });
    }
    await db.listings.deleteById(existing.id);
    return res.json({ deleted: true, id: existing.id });
  } catch (err) {
    return next(err);
  }
});

router.post('/:id/save', requireAuth, async (req, res, next) => {
  try {
    const listing = await db.listings.findById(req.params.id);
    if (!listing) {
      return res.status(404).json({ error: 'Listing not found.' });
    }
    const current = new Set(req.user.savedListingIds || []);
    let saved;
    if (current.has(listing.id)) {
      current.delete(listing.id);
      saved = false;
    } else {
      current.add(listing.id);
      saved = true;
    }
    const updatedUser = await db.users.updateById(req.user.id, {
      savedListingIds: Array.from(current),
    });
    return res.json({
      saved,
      savedListingIds: updatedUser.savedListingIds || [],
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
