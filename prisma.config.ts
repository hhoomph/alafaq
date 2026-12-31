// Prisma 7 CLI configuration (Migrate/Studio/generate).
// Connection URLs moved here from schema.prisma per the Prisma 7 config model.
// NOTE: Prisma 7 does not auto-load .env files — dotenv/config is required.
import 'dotenv/config'
import { defineConfig, env } from 'prisma/config'

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'node --import tsx prisma/seed.mts',
  },
  datasource: {
    url: process.env.ALAFAQ_DIRECT_URL?.trim() || process.env.ALAFAQ_DATABASE_URL?.trim() || env('DATABASE_URL'),
  },
})
