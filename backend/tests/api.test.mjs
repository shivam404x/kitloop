import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { createApp } from '../src/app.js';
import { connectDatabase } from '../src/db/store.js';
import { seedDatabaseIfEmpty } from '../src/seed.js';

let server;
let baseUrl;
let tempDir;

async function api(route, { method = 'GET', token, body } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${baseUrl}${route}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  return { status: res.status, data };
}

before(async () => {
  process.env.NODE_ENV = 'test';
  tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'kitloop-test-'));
  process.env.KITLOOP_DB_PATH = path.join(tempDir, 'kitloop-test-db.json');

  await connectDatabase();
  await seedDatabaseIfEmpty();

  const app = createApp();
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  baseUrl = `http://127.0.0.1:${addr.port}`;
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  if (tempDir) {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
});

test('health & meta endpoints return seeded Gurugram pilot data', async () => {
  const health = await api('/api/health');
  assert.equal(health.status, 200);
  assert.equal(health.data.ok, true);

  const meta = await api('/api/meta');
  assert.equal(meta.status, 200);
  assert.ok(meta.data.campuses.length >= 2);
  assert.ok(meta.data.stats.demoListings >= 6);
});

test('full 3-minute live demo flow: seller lists -> buyer searches -> requests -> seller accepts & updates status', async () => {
  // 1. Sign in as demo seller
  const sellerLogin = await api('/api/auth/demo-login', {
    method: 'POST',
    body: { account: 'seller' },
  });
  assert.equal(sellerLogin.status, 200);
  const sellerToken = sellerLogin.data.token;

  // 2. Seller creates a textbook listing
  const created = await api('/api/listings', {
    method: 'POST',
    token: sellerToken,
    body: {
      title: 'Operating System Concepts (Silberschatz) 10th Ed',
      category: 'textbooks',
      condition: 'good',
      conditionNotes: 'No missing pages, light bookmark tabs.',
      price: 390,
      isFree: false,
      description: 'Used for 5th semester OS course. Clean copy ready for campus handover.',
      handoverPoint: 'Central Library Entrance',
      campusId: 'ncu-gurugram',
    },
  });
  assert.equal(created.status, 201);
  const listingId = created.data.listing.id;
  assert.equal(created.data.listing.isDemo, false);

  // 3. Sign in as demo buyer and search for the listing
  const buyerLogin = await api('/api/auth/demo-login', {
    method: 'POST',
    body: { account: 'buyer' },
  });
  assert.equal(buyerLogin.status, 200);
  const buyerToken = buyerLogin.data.token;

  const searchRes = await api('/api/listings?q=Silberschatz&category=textbooks');
  assert.equal(searchRes.status, 200);
  assert.equal(searchRes.data.listings.length, 1);
  assert.equal(searchRes.data.listings[0].id, listingId);

  // 4. Ownership check: buyer CANNOT edit seller's listing
  const forbiddenEdit = await api(`/api/listings/${listingId}`, {
    method: 'PATCH',
    token: buyerToken,
    body: { price: 10 },
  });
  assert.equal(forbiddenEdit.status, 403);

  // 5. Buyer toggles saved listing (P1) and sends interest request
  const saveRes = await api(`/api/listings/${listingId}/save`, {
    method: 'POST',
    token: buyerToken,
  });
  assert.equal(saveRes.status, 200);
  assert.equal(saveRes.data.saved, true);

  const reqRes = await api('/api/requests', {
    method: 'POST',
    token: buyerToken,
    body: {
      listingId,
      message: 'Hi! Can I pick this up near Central Library at 2 PM?',
      preferredHandover: 'Central Library Entrance at 2:00 PM',
    },
  });
  assert.equal(reqRes.status, 201);
  const requestId = reqRes.data.request.id;

  // 6. Seller views incoming requests, accepts & marks listing reserved
  const sellerReqs = await api('/api/requests', { token: sellerToken });
  assert.equal(sellerReqs.status, 200);
  assert.ok(sellerReqs.data.incoming.some((r) => r.id === requestId));

  const acceptRes = await api(`/api/requests/${requestId}`, {
    method: 'PATCH',
    token: sellerToken,
    body: {
      requestStatus: 'accepted',
      sellerReply: 'Sure! Meet me at Central Library Entrance at 2 PM.',
      markListingReserved: true,
    },
  });
  assert.equal(acceptRes.status, 200);
  assert.equal(acceptRes.data.request.requestStatus, 'accepted');

  // 7. Seller updates listing status to sold
  const soldRes = await api(`/api/listings/${listingId}`, {
    method: 'PATCH',
    token: sellerToken,
    body: { status: 'sold' },
  });
  assert.equal(soldRes.status, 200);
  assert.equal(soldRes.data.listing.status, 'sold');
});

test('report listing & moderator review + pilot signup work end-to-end', async () => {
  const listings = await api('/api/listings');
  const firstId = listings.data.listings[0].id;

  const reportRes = await api('/api/reports', {
    method: 'POST',
    body: {
      listingId: firstId,
      reason: 'Misleading condition',
      details: 'Test report from API test suite.',
      reporterEmail: 'student@campus.edu',
    },
  });
  assert.equal(reportRes.status, 201);
  const reportId = reportRes.data.report.id;

  const modLogin = await api('/api/auth/demo-login', {
    method: 'POST',
    body: { account: 'moderator' },
  });
  assert.equal(modLogin.status, 200);

  const resolveRes = await api(`/api/reports/${reportId}`, {
    method: 'PATCH',
    token: modLogin.data.token,
    body: {
      reviewStatus: 'resolved',
      moderatorNote: 'Checked with seller and confirmed item condition.',
    },
  });
  assert.equal(resolveRes.status, 200);
  assert.equal(resolveRes.data.report.reviewStatus, 'resolved');

  const signupRes = await api('/api/pilot-signups', {
    method: 'POST',
    body: {
      name: 'Neha Gupta',
      email: 'neha@ncuindia.edu',
      campusId: 'ncu-gurugram',
      roleInterest: 'both',
      note: 'Looking for 2nd year ECE textbooks.',
    },
  });
  assert.equal(signupRes.status, 201);
});
