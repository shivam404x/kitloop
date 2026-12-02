import { createApp } from '../backend/src/app.js';
import { connectDatabase } from '../backend/src/db/store.js';
import { seedDatabaseIfEmpty } from '../backend/src/seed.js';

const app = createApp();
let initPromise = null;

async function ensureInitialized() {
  if (!initPromise) {
    initPromise = (async () => {
      await connectDatabase();
      await seedDatabaseIfEmpty();
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

export default async function handler(req, res) {
  await ensureInitialized();
  return app(req, res);
}
