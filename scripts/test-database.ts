// Verifies the Prisma 7 setup: connection via the PrismaPg driver adapter and
// a live round-trip against the configured database. Run with: bun run db:test
import 'dotenv/config'
import prisma from '../src/lib/prisma'

async function testDatabase() {
  console.log('🔍 Testing Prisma connection...\n')

  try {
    const userCount = await prisma.user.count()
    console.log('✅ Connected to database!')
    console.log(`📊 Users in database: ${userCount}`)

    const plans = await prisma.subscriptionPlan.findMany({ take: 5 })
    console.log(`💳 Subscription plans: ${plans.length ? plans.map((p) => p.name).join(', ') : 'none (run bun run prisma:seed)'}`)

    console.log('\n🎉 All tests passed! Your database is working perfectly.\n')
  } catch (error) {
    console.error('❌ Error:', error)
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

testDatabase()
