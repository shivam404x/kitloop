import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import {
  ListingModel,
  PilotSignupModel,
  ReportModel,
  RequestModel,
  UserModel,
} from './models.js';

const DEFAULT_DATA_PATH =
  process.env.VERCEL === '1'
    ? path.join(os.tmpdir(), 'kitloop-db.json')
    : path.resolve(process.cwd(), 'data', 'kitloop-db.json');

function getDbFilePath() {
  return process.env.KITLOOP_DB_PATH
    ? path.resolve(process.env.KITLOOP_DB_PATH)
    : DEFAULT_DATA_PATH;
}

function nowIso() {
  return new Date().toISOString();
}

function makeId() {
  return crypto.randomUUID().replace(/-/g, '').slice(0, 24);
}

function normalizeDoc(doc) {
  if (!doc) return null;
  const plain = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  const id = plain.id || (plain._id ? String(plain._id) : undefined);
  const { _id, __v, ...rest } = plain;
  return { id, ...rest };
}

class JsonStore {
  constructor() {
    this.writeQueue = Promise.resolve();
  }

  async ensureFile() {
    const filePath = getDbFilePath();
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    try {
      await fs.access(filePath);
    } catch {
      const initial = {
        users: [],
        listings: [],
        requests: [],
        reports: [],
        pilotSignups: [],
      };
      await fs.writeFile(filePath, JSON.stringify(initial, null, 2), 'utf8');
    }
    return filePath;
  }

  async readAll() {
    const filePath = await this.ensureFile();
    const raw = await fs.readFile(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      users: parsed.users || [],
      listings: parsed.listings || [],
      requests: parsed.requests || [],
      reports: parsed.reports || [],
      pilotSignups: parsed.pilotSignups || [],
    };
  }

  async mutate(fn) {
    const run = this.writeQueue.then(async () => {
      const data = await this.readAll();
      const result = await fn(data);
      const filePath = await this.ensureFile();
      await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf8');
      return result;
    });
    this.writeQueue = run.catch(() => {});
    return run;
  }
}

const jsonStore = new JsonStore();
let useMongo = false;

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI?.trim();
  if (uri) {
    await mongoose.connect(uri);
    useMongo = true;
    return { mode: 'mongodb' };
  }
  useMongo = false;
  await jsonStore.ensureFile();
  return { mode: 'json', path: getDbFilePath() };
}

export function getDatabaseMode() {
  return useMongo ? 'mongodb' : 'json';
}

export const db = {
  users: {
    async count() {
      if (useMongo) return UserModel.countDocuments();
      const data = await jsonStore.readAll();
      return data.users.length;
    },
    async findAll() {
      if (useMongo) {
        const docs = await UserModel.find().lean();
        return docs.map(normalizeDoc);
      }
      const data = await jsonStore.readAll();
      return data.users.map((u) => ({ ...u }));
    },
    async findById(id) {
      if (!id) return null;
      if (useMongo) {
        if (!mongoose.isValidObjectId(id)) return null;
        return normalizeDoc(await UserModel.findById(id).lean());
      }
      const data = await jsonStore.readAll();
      const found = data.users.find((u) => u.id === id);
      return found ? { ...found } : null;
    },
    async findByEmail(email) {
      const normalized = String(email || '').trim().toLowerCase();
      if (!normalized) return null;
      if (useMongo) {
        return normalizeDoc(await UserModel.findOne({ email: normalized }).lean());
      }
      const data = await jsonStore.readAll();
      const found = data.users.find((u) => u.email.toLowerCase() === normalized);
      return found ? { ...found } : null;
    },
    async create(payload) {
      if (useMongo) {
        const doc = await UserModel.create(payload);
        return normalizeDoc(doc);
      }
      return jsonStore.mutate((data) => {
        const ts = nowIso();
        const item = {
          id: payload.id || makeId(),
          displayName: payload.displayName,
          email: payload.email.toLowerCase(),
          passwordHash: payload.passwordHash,
          campusId: payload.campusId,
          role: payload.role || 'student',
          department: payload.department || '',
          yearOfStudy: payload.yearOfStudy || '',
          savedListingIds: payload.savedListingIds || [],
          createdAt: ts,
          updatedAt: ts,
        };
        data.users.push(item);
        return { ...item };
      });
    },
    async updateById(id, patch) {
      if (useMongo) {
        if (!mongoose.isValidObjectId(id)) return null;
        const doc = await UserModel.findByIdAndUpdate(id, patch, { new: true }).lean();
        return normalizeDoc(doc);
      }
      return jsonStore.mutate((data) => {
        const idx = data.users.findIndex((u) => u.id === id);
        if (idx === -1) return null;
        data.users[idx] = { ...data.users[idx], ...patch, updatedAt: nowIso() };
        return { ...data.users[idx] };
      });
    },
  },

  listings: {
    async count() {
      if (useMongo) return ListingModel.countDocuments();
      const data = await jsonStore.readAll();
      return data.listings.length;
    },
    async findAll(filters = {}) {
      let items;
      if (useMongo) {
        const docs = await ListingModel.find().sort({ createdAt: -1 }).lean();
        items = docs.map(normalizeDoc);
      } else {
        const data = await jsonStore.readAll();
        items = [...data.listings].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      }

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
        ids,
        sort,
      } = filters;

      if (Array.isArray(ids)) {
        const idSet = new Set(ids);
        items = items.filter((item) => idSet.has(item.id));
      }
      if (campusId && campusId !== 'all') {
        items = items.filter((item) => item.campusId === campusId);
      }
      if (category && category !== 'all') {
        items = items.filter((item) => item.category === category);
      }
      if (condition && condition !== 'all') {
        items = items.filter((item) => item.condition === condition);
      }
      if (status && status !== 'all') {
        items = items.filter((item) => item.status === status);
      }
      if (sellerId) {
        items = items.filter((item) => item.sellerId === sellerId);
      }
      if (freeOnly === true || freeOnly === 'true') {
        items = items.filter((item) => item.isFree || item.price === 0);
      }
      if (minPrice !== undefined && minPrice !== '' && !Number.isNaN(Number(minPrice))) {
        items = items.filter((item) => item.price >= Number(minPrice));
      }
      if (maxPrice !== undefined && maxPrice !== '' && !Number.isNaN(Number(maxPrice))) {
        items = items.filter((item) => item.price <= Number(maxPrice));
      }
      if (q && String(q).trim()) {
        const term = String(q).trim().toLowerCase();
        items = items.filter(
          (item) =>
            item.title.toLowerCase().includes(term) ||
            item.description.toLowerCase().includes(term) ||
            item.handoverPoint.toLowerCase().includes(term)
        );
      }

      if (sort === 'price_asc') {
        items.sort((a, b) => a.price - b.price);
      } else if (sort === 'price_desc') {
        items.sort((a, b) => b.price - a.price);
      } else {
        items.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      }

      return items;
    },
    async findById(id) {
      if (!id) return null;
      if (useMongo) {
        if (!mongoose.isValidObjectId(id)) return null;
        return normalizeDoc(await ListingModel.findById(id).lean());
      }
      const data = await jsonStore.readAll();
      const found = data.listings.find((l) => l.id === id);
      return found ? { ...found } : null;
    },
    async create(payload) {
      if (useMongo) {
        const doc = await ListingModel.create(payload);
        return normalizeDoc(doc);
      }
      return jsonStore.mutate((data) => {
        const ts = nowIso();
        const item = {
          id: payload.id || makeId(),
          sellerId: payload.sellerId,
          campusId: payload.campusId,
          title: payload.title,
          category: payload.category,
          condition: payload.condition,
          conditionNotes: payload.conditionNotes || '',
          price: Number(payload.price),
          isFree: Boolean(payload.isFree || Number(payload.price) === 0),
          description: payload.description,
          imageUrls: payload.imageUrls || [],
          handoverPoint: payload.handoverPoint,
          status: payload.status || 'available',
          isDemo: Boolean(payload.isDemo),
          createdAt: ts,
          updatedAt: ts,
        };
        data.listings.push(item);
        return { ...item };
      });
    },
    async updateById(id, patch) {
      if (useMongo) {
        if (!mongoose.isValidObjectId(id)) return null;
        const doc = await ListingModel.findByIdAndUpdate(id, patch, { new: true }).lean();
        return normalizeDoc(doc);
      }
      return jsonStore.mutate((data) => {
        const idx = data.listings.findIndex((l) => l.id === id);
        if (idx === -1) return null;
        data.listings[idx] = { ...data.listings[idx], ...patch, updatedAt: nowIso() };
        return { ...data.listings[idx] };
      });
    },
    async deleteById(id) {
      if (useMongo) {
        if (!mongoose.isValidObjectId(id)) return false;
        const res = await ListingModel.findByIdAndDelete(id);
        return Boolean(res);
      }
      return jsonStore.mutate((data) => {
        const before = data.listings.length;
        data.listings = data.listings.filter((l) => l.id !== id);
        return data.listings.length < before;
      });
    },
  },

  requests: {
    async findAll(filters = {}) {
      let items;
      if (useMongo) {
        const docs = await RequestModel.find().sort({ createdAt: -1 }).lean();
        items = docs.map(normalizeDoc);
      } else {
        const data = await jsonStore.readAll();
        items = [...data.requests].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      }
      if (filters.listingId) items = items.filter((r) => r.listingId === filters.listingId);
      if (filters.buyerId) items = items.filter((r) => r.buyerId === filters.buyerId);
      if (filters.sellerId) items = items.filter((r) => r.sellerId === filters.sellerId);
      return items;
    },
    async findById(id) {
      if (!id) return null;
      if (useMongo) {
        if (!mongoose.isValidObjectId(id)) return null;
        return normalizeDoc(await RequestModel.findById(id).lean());
      }
      const data = await jsonStore.readAll();
      const found = data.requests.find((r) => r.id === id);
      return found ? { ...found } : null;
    },
    async create(payload) {
      if (useMongo) {
        const doc = await RequestModel.create(payload);
        return normalizeDoc(doc);
      }
      return jsonStore.mutate((data) => {
        const ts = nowIso();
        const item = {
          id: payload.id || makeId(),
          listingId: payload.listingId,
          buyerId: payload.buyerId,
          sellerId: payload.sellerId,
          message: payload.message,
          preferredHandover: payload.preferredHandover || '',
          sellerReply: payload.sellerReply || '',
          requestStatus: payload.requestStatus || 'pending',
          createdAt: ts,
          updatedAt: ts,
        };
        data.requests.push(item);
        return { ...item };
      });
    },
    async updateById(id, patch) {
      if (useMongo) {
        if (!mongoose.isValidObjectId(id)) return null;
        const doc = await RequestModel.findByIdAndUpdate(id, patch, { new: true }).lean();
        return normalizeDoc(doc);
      }
      return jsonStore.mutate((data) => {
        const idx = data.requests.findIndex((r) => r.id === id);
        if (idx === -1) return null;
        data.requests[idx] = { ...data.requests[idx], ...patch, updatedAt: nowIso() };
        return { ...data.requests[idx] };
      });
    },
  },

  reports: {
    async findAll(filters = {}) {
      let items;
      if (useMongo) {
        const docs = await ReportModel.find().sort({ createdAt: -1 }).lean();
        items = docs.map(normalizeDoc);
      } else {
        const data = await jsonStore.readAll();
        items = [...data.reports].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      }
      if (filters.reviewStatus) {
        items = items.filter((r) => r.reviewStatus === filters.reviewStatus);
      }
      if (filters.listingId) {
        items = items.filter((r) => r.listingId === filters.listingId);
      }
      return items;
    },
    async findById(id) {
      if (!id) return null;
      if (useMongo) {
        if (!mongoose.isValidObjectId(id)) return null;
        return normalizeDoc(await ReportModel.findById(id).lean());
      }
      const data = await jsonStore.readAll();
      const found = data.reports.find((r) => r.id === id);
      return found ? { ...found } : null;
    },
    async create(payload) {
      if (useMongo) {
        const doc = await ReportModel.create(payload);
        return normalizeDoc(doc);
      }
      return jsonStore.mutate((data) => {
        const ts = nowIso();
        const item = {
          id: payload.id || makeId(),
          listingId: payload.listingId,
          reporterId: payload.reporterId || 'anonymous',
          reporterEmail: payload.reporterEmail || '',
          reason: payload.reason,
          details: payload.details || '',
          reviewStatus: payload.reviewStatus || 'open',
          moderatorNote: payload.moderatorNote || '',
          createdAt: ts,
          updatedAt: ts,
        };
        data.reports.push(item);
        return { ...item };
      });
    },
    async updateById(id, patch) {
      if (useMongo) {
        if (!mongoose.isValidObjectId(id)) return null;
        const doc = await ReportModel.findByIdAndUpdate(id, patch, { new: true }).lean();
        return normalizeDoc(doc);
      }
      return jsonStore.mutate((data) => {
        const idx = data.reports.findIndex((r) => r.id === id);
        if (idx === -1) return null;
        data.reports[idx] = { ...data.reports[idx], ...patch, updatedAt: nowIso() };
        return { ...data.reports[idx] };
      });
    },
  },

  pilotSignups: {
    async findAll() {
      if (useMongo) {
        const docs = await PilotSignupModel.find().sort({ createdAt: -1 }).lean();
        return docs.map(normalizeDoc);
      }
      const data = await jsonStore.readAll();
      return [...data.pilotSignups].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    },
    async create(payload) {
      if (useMongo) {
        const doc = await PilotSignupModel.create(payload);
        return normalizeDoc(doc);
      }
      return jsonStore.mutate((data) => {
        const ts = nowIso();
        const item = {
          id: payload.id || makeId(),
          name: payload.name,
          email: payload.email.toLowerCase(),
          campusId: payload.campusId,
          roleInterest: payload.roleInterest || 'both',
          note: payload.note || '',
          createdAt: ts,
          updatedAt: ts,
        };
        data.pilotSignups.push(item);
        return { ...item };
      });
    },
  },
};
