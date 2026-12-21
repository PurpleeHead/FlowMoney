import 'dotenv/config';
import { defineConfig } from 'prisma/config';

// Render may inject the canonical URL through an environment group; support
// the explicit Neon alias as a fallback for production and staging deploys.
const databaseUrl = process.env.NUMMIOX_DATABASE_URL || process.env.NEON_DATABASE_URL || process.env.DATABASE_URL || '';
const databaseUrlSource = process.env.NUMMIOX_DATABASE_URL ? 'NUMMIOX_DATABASE_URL' : process.env.NEON_DATABASE_URL ? 'NEON_DATABASE_URL' : process.env.DATABASE_URL ? 'DATABASE_URL' : 'missing';
console.info(`[database-config] connection source: ${databaseUrlSource}`);

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    url: databaseUrl,
  },
});
