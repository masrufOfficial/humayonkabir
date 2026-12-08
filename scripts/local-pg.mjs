import path from 'path';
import fs from 'fs';
import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';

const dataDir = path.resolve(process.cwd(), '.local-pg', 'pglite');
fs.mkdirSync(dataDir, { recursive: true });

async function main() {
  console.log('[Local PG] Opening persistent PGlite PostgreSQL database at', dataDir);
  const db = new PGlite(dataDir);
  await db.waitReady;

  const server = new PGLiteSocketServer({
    db,
    host: '127.0.0.1',
    port: 5432,
  });

  await server.start();
  console.log('[Local PG] PostgreSQL wire server listening on 127.0.0.1:5432');

  const shutdown = async () => {
    console.log('[Local PG] Shutting down...');
    try {
      await server.stop();
      await db.close();
    } catch {
      // ignore
    }
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  console.error('[Local PG] Error:', err);
  process.exit(1);
});
