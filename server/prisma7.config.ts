import 'dotenv/config';
import { defineConfig } from 'prisma/config';

// Render may inject the canonical URL through an environment group; support
// the explicit Neon alias as a fallback for production and staging deploys.
const databaseUrl = process.env.DATABASE_URL || process.env.NEON_DATABASE_URL || '';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    url: databaseUrl,
  },
});
