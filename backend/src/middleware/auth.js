import jwt from 'jsonwebtoken';
import { db } from '../db/store.js';

function getJwtSecret() {
  return process.env.JWT_SECRET || 'kitloop-dev-secret-change-in-production';
}

export function signToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role,
    },
    getJwtSecret(),
    { expiresIn: '7d' }
  );
}

export function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash, ...safe } = user;
  return safe;
}

export async function optionalAuth(req, _res, next) {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      req.user = null;
      return next();
    }
    const token = header.slice('Bearer '.length).trim();
    const payload = jwt.verify(token, getJwtSecret());
    const user =
      (await db.users.findById(payload.sub)) ||
      (payload.email ? await db.users.findByEmail(payload.email) : null);
    req.user = user ? sanitizeUser(user) : null;
    return next();
  } catch {
    req.user = null;
    return next();
  }
}

export async function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required. Please sign in.' });
  }
  try {
    const token = header.slice('Bearer '.length).trim();
    const payload = jwt.verify(token, getJwtSecret());
    const user =
      (await db.users.findById(payload.sub)) ||
      (payload.email ? await db.users.findByEmail(payload.email) : null);
    if (!user) {
      return res.status(401).json({ error: 'Account not found. Please sign in again.' });
    }
    req.user = sanitizeUser(user);
    return next();
  } catch {
    return res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
  }
}

export function requireModerator(req, res, next) {
  if (!req.user || req.user.role !== 'moderator') {
    return res.status(403).json({ error: 'Moderator access required.' });
  }
  return next();
}
