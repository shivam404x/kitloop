import express from 'express';
import { z } from 'zod';
import { db } from '../db/store.js';
import { REPORT_STATUSES } from '../config/constants.js';
import { optionalAuth, requireAuth, requireModerator } from '../middleware/auth.js';

const router = express.Router();
const reportStatusSet = new Set(REPORT_STATUSES);

const createReportSchema = z.object({
  listingId: z.string().min(1, 'Listing ID is required'),
  reason: z.string().trim().min(3, 'Please select or enter a reason').max(120),
  details: z.string().trim().max(800).optional().default(''),
  reporterEmail: z.string().trim().email('Invalid email').optional().or(z.literal('')),
});

const updateReportSchema = z.object({
  reviewStatus: z.string().refine((v) => reportStatusSet.has(v), 'Invalid review status'),
  moderatorNote: z.string().trim().max(400).optional().default(''),
});

async function enrichReports(reports) {
  const listings = await db.listings.findAll();
  const listingMap = new Map(
    listings.map((l) => [l.id, { id: l.id, title: l.title, status: l.status, campusId: l.campusId }])
  );
  return reports.map((r) => ({
    ...r,
    listing: listingMap.get(r.listingId) || null,
  }));
}

router.post('/', optionalAuth, async (req, res, next) => {
  try {
    const parsed = createReportSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid report' });
    }

    const { listingId, reason, details, reporterEmail } = parsed.data;
    const listing = await db.listings.findById(listingId);
    if (!listing && listingId !== 'general') {
      return res.status(404).json({ error: 'Listing not found.' });
    }

    const report = await db.reports.create({
      listingId,
      reporterId: req.user?.id || 'anonymous',
      reporterEmail: req.user?.email || reporterEmail || '',
      reason,
      details,
      reviewStatus: 'open',
    });

    const [enriched] = await enrichReports([report]);
    return res.status(201).json({ report: enriched });
  } catch (err) {
    return next(err);
  }
});

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const all = await db.reports.findAll();
    const visible =
      req.user.role === 'moderator'
        ? all
        : all.filter((r) => r.reporterId === req.user.id);
    const enriched = await enrichReports(visible);
    return res.json({ reports: enriched });
  } catch (err) {
    return next(err);
  }
});

router.patch('/:id', requireAuth, requireModerator, async (req, res, next) => {
  try {
    const existing = await db.reports.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Report not found.' });
    }

    const parsed = updateReportSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid status' });
    }

    const updated = await db.reports.updateById(existing.id, {
      reviewStatus: parsed.data.reviewStatus,
      moderatorNote: parsed.data.moderatorNote,
    });
    const [enriched] = await enrichReports([updated]);
    return res.json({ report: enriched });
  } catch (err) {
    return next(err);
  }
});

export default router;
