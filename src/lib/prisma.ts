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

// Serverless-friendly pool: cap concurrent connections and fail fast
// instead of hanging when the database is saturated.
const adapter = new PrismaPg({
  connectionString: resolveConnectionString(),
  max: 5,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
})

const globalForPrisma = global as unknown as { prisma: PrismaClient }

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

export default prisma
