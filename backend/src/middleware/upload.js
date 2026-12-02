import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import multer from 'multer';

export const UPLOADS_DIR =
  process.env.VERCEL === '1'
    ? path.join(os.tmpdir(), 'kitloop-uploads')
    : path.resolve(process.cwd(), 'uploads');
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const ALLOWED_MIME = new Map([
  ['image/jpeg', '.jpg'],
  ['image/jpg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = ALLOWED_MIME.get(file.mimetype) || '.jpg';
    const unique = crypto.randomBytes(8).toString('hex');
    cb(null, `listing-${Date.now()}-${unique}${ext}`);
  },
});

export const uploadListingImages = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB max per image
    files: 3,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME.has(file.mimetype)) {
      cb(new Error('Only JPG, PNG, and WebP images up to 5MB are allowed.'));
      return;
    }
    cb(null, true);
  },
});
