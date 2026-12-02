import express from 'express';
import { z } from 'zod';
import { db } from '../db/store.js';
import { REQUEST_STATUSES } from '../config/constants.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();
const requestStatusSet = new Set(REQUEST_STATUSES);

const createRequestSchema = z.object({
  listingId: z.string().min(1, 'Listing ID is required'),
  message: z.string().trim().min(5, 'Please include a short message for the seller').max(600),
  preferredHandover: z.string().trim().max(160).optional().default(''),
});

const respondRequestSchema = z.object({
  requestStatus: z.string().refine((v) => requestStatusSet.has(v), 'Invalid request status'),
  sellerReply: z.string().trim().max(600).optional().default(''),
  markListingReserved: z.boolean().optional().default(false),
});

async function enrichRequests(requests) {
  const [users, listings] = await Promise.all([db.users.findAll(), db.listings.findAll()]);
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
  const listingMap = new Map(
    listings.map((l) => [
      l.id,
      {
        id: l.id,
        title: l.title,
        price: l.price,
        isFree: l.isFree,
        status: l.status,
        handoverPoint: l.handoverPoint,
        imageUrls: l.imageUrls,
        campusId: l.campusId,
      },
    ])
  );

  return requests.map((reqItem) => ({
    ...reqItem,
    buyer: userMap.get(reqItem.buyerId) || { id: reqItem.buyerId, displayName: 'Student' },
    seller: userMap.get(reqItem.sellerId) || { id: reqItem.sellerId, displayName: 'Seller' },
    listing: listingMap.get(reqItem.listingId) || null,
  }));
}

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const [incomingRaw, outgoingRaw] = await Promise.all([
      db.requests.findAll({ sellerId: req.user.id }),
      db.requests.findAll({ buyerId: req.user.id }),
    ]);

    const [incoming, outgoing] = await Promise.all([
      enrichRequests(incomingRaw),
      enrichRequests(outgoingRaw),
    ]);

    return res.json({ incoming, outgoing });
  } catch (err) {
    return next(err);
  }
});

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const parsed = createRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid request' });
    }

    const { listingId, message, preferredHandover } = parsed.data;
    const listing = await db.listings.findById(listingId);
    if (!listing) {
      return res.status(404).json({ error: 'Listing not found.' });
    }
    if (listing.sellerId === req.user.id) {
      return res.status(400).json({ error: 'You cannot send an interest request on your own listing.' });
    }
    if (listing.status === 'sold' || listing.status === 'given_away') {
      return res.status(400).json({ error: 'This item has already been sold or given away.' });
    }

    const created = await db.requests.create({
      listingId: listing.id,
      buyerId: req.user.id,
      sellerId: listing.sellerId,
      message,
      preferredHandover: preferredHandover || listing.handoverPoint,
      requestStatus: 'pending',
    });

    const [enriched] = await enrichRequests([created]);
    return res.status(201).json({ request: enriched });
  } catch (err) {
    return next(err);
  }
});

router.patch('/:id', requireAuth, async (req, res, next) => {
  try {
    const existing = await db.requests.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Interest request not found.' });
    }
    if (existing.sellerId !== req.user.id) {
      return res.status(403).json({ error: 'Only the seller can respond to this request.' });
    }

    const parsed = respondRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid response' });
    }

    const updated = await db.requests.updateById(existing.id, {
      requestStatus: parsed.data.requestStatus,
      sellerReply: parsed.data.sellerReply,
    });

    if (parsed.data.requestStatus === 'accepted' && parsed.data.markListingReserved) {
      await db.listings.updateById(existing.listingId, { status: 'reserved' });
    }

    const [enriched] = await enrichRequests([updated]);
    return res.json({ request: enriched });
  } catch (err) {
    return next(err);
  }
});

export default router;
