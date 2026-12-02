import 'dotenv/config';
import { createApp } from './app.js';
import { connectDatabase } from './db/store.js';
import { seedDatabaseIfEmpty } from './seed.js';

const PORT = Number(process.env.PORT) || 5001;

async function start() {
  const dbStatus = await connectDatabase();
  const seedStatus = await seedDatabaseIfEmpty();
  const app = createApp();

  app.listen(PORT, () => {
    console.log(
      `KitLoop API listening on http://localhost:${PORT} (storage: ${dbStatus.mode}${
        seedStatus.seeded ? ', seeded demo data' : ''
      })`
    );
  });
}

start().catch((err) => {
  console.error('Failed to start KitLoop API:', err);
  process.exit(1);
});
