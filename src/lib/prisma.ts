import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../generated/prisma/client'

// Prisma 7: the driver adapter owns the connection (no URL in the schema).
// The pool is managed by `pg`; pool sizing can be tuned via PrismaPg options.
function resolveConnectionString(): string {
  const connectionString = process.env.ALAFAQ_DATABASE_URL?.trim() || process.env.DATABASE_URL
  if (!connectionString) {
    throw new Error(
      'Set ALAFAQ_DATABASE_URL or DATABASE_URL in the server environment.'
    )
  }
  return connectionString
}

// Each Vercel instance has its own pool. Queue concurrent reads locally rather
// than opening a separate database connection for every homepage query.
const globalForPrisma = globalThis as typeof globalThis & { prisma?: PrismaClient }

export const prisma = globalForPrisma.prisma ??= new PrismaClient({
  adapter: new PrismaPg({
    connectionString: resolveConnectionString(),
    max: process.env.VERCEL === '1' ? 1 : 5,
    idleTimeoutMillis: 5_000,
    connectionTimeoutMillis: 10_000,
  }),
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
})

export default prisma
