import 'dotenv/config';
import { defineConfig } from 'prisma/config';

// Render starts the production migration command from the repository root.
// Keep a root-level Prisma config so that command resolves the same Neon DB
// as the server workspace config.
const databaseUrl =
  process.env.NUMMIOX_DATABASE_URL ||
  process.env.NEON_DATABASE_URL ||
  process.env.DATABASE_URL ||
  '';

const databaseUrlSource = process.env.NUMMIOX_DATABASE_URL
  ? 'NUMMIOX_DATABASE_URL'
  : process.env.NEON_DATABASE_URL
    ? 'NEON_DATABASE_URL'
    : process.env.DATABASE_URL
      ? 'DATABASE_URL'
      : 'missing';

console.info(`[database-config:root] connection source: ${databaseUrlSource}`);

export default defineConfig({
  schema: 'server/prisma/schema.prisma',
  migrations: {
    path: 'server/prisma/migrations',
  },
  datasource: {
    url: databaseUrl,
  },
});
