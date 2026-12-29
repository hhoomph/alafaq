import bcrypt from 'bcryptjs'
import { hashPassword } from 'better-auth/crypto'
// Reuse the shared PrismaClient singleton (PrismaPg driver adapter already wired).
import { prisma } from '../src/lib/prisma'
async function main() {
  console.log('🌱 Starting database seed...')
  await prisma.subscriptionPlan.upsert({
    where: { slug: 'basic' },
    update: {},
    create: {
      name: 'Basic Plan',
      slug: 'basic',
      description: 'Access to basic content with limited premium articles',
      price: 9.99,
      currency: 'USD',
      durationDays: 30,
      features: ['Access to 5 premium articles per month', 'Ad-free experience', 'Email newsletters'],
      isActive: true,
    },
  })
  await prisma.subscriptionPlan.upsert({
    where: { slug: 'premium' },
    update: {},
    create: {
      name: 'Premium Plan',
      slug: 'premium',
      description: 'Full unlimited access to all premium content',
      price: 19.99,
      currency: 'USD',
      durationDays: 30,
      features: [
        'Unlimited access to all premium content',
        'Ad-free experience',
        'Exclusive newsletters',
        'Priority support',
        'Early access to features',
      ],
      isActive: true,
    },
  })
  console.log('✅ Created subscription plans')
  const categories = [
    {
      name: 'مقالات',
      slug: 'article',
      description: '',
      color: '#16a34a',
      gradient: 'linear-gradient(to left bottom, #16a340, #22c55e)',
      order: 1,
    },
    {
      name: 'قبس من نور',
      slug: 'a-glimpse-of-light',
      description: '',
      color: '#e7d607',
      gradient: 'linear-gradient(to left bottom, #d5bb00, #fbbf24)',
      order: 4,
    },
    {
      name: 'مصطلح الأسبوع',
      slug: 'term-of-the-week',
      description: '',
      color: '#8b5cf6',
      gradient: 'linear-gradient(to left bottom, #8b5cf6, #a78bfa)',
      order: 5,
    },
    {
      name: 'کلمات للحیاة',
      slug: 'words-for-life',
      description: '',
      color: '#ec4899',
      gradient: 'linear-gradient(to left bottom, #ec4899, #f472b6)',
      order: 6,
    },
  ]
  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: {},
      create: category,
    })
  }
  console.log('✅ Created categories')
  const adminHashedPassword = await bcrypt.hash('admin123', 12)
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@alafaq.com' },
    update: {},
    create: {
      email: 'admin@alafaq.com',
      name: 'Admin User',
      password: adminHashedPassword,
      role: 'SUPERADMIN',
      emailVerified: true,
    },
  })
  // Better Auth stores credential passwords on the Account model.
  const credentialPassword = await hashPassword('admin123')
  await prisma.account.upsert({
    where: {
      providerId_accountId: {
        providerId: 'credential',
        accountId: adminUser.id,
      },
    },
    update: {},
    create: {
      userId: adminUser.id,
      accountId: adminUser.id,
      providerId: 'credential',
      password: credentialPassword,
    },
  })
  console.log('✅ Created admin user')
  console.log('📧 Email: admin@alafaq.com')
  console.log('🔑 Password: admin123')
  const authors = [
    {
      name: 'عليرضا مكتب دار',
      slug: 'alireze-maktabdar',
      title: 'رئيس التحرير',
      bio: '',
      email: 'maktabdar@alafaq.com',
      articleCount: 0,
      isActive: true,
    },
    {
      name: 'أحمد باقر الطويل',
      slug: 'ahmed-baqer-tavil',
      title: '',
      bio: '',
      email: '',
      articleCount: 0,
      isActive: true,
    },
    {
      name: 'أمین أمیني فر',
      slug: 'amin-aminifar',
      title: '',
      bio: 'باحث في التاريخ الإسلامي- حوزة النجف الأشرف',
      email: '',
      articleCount: 0,
      isActive: true,
    },
  ]
  for (const author of authors) {
    await prisma.author.upsert({
      where: { slug: author.slug },
      update: {},
      create: author,
    })
  }
  console.log('✅ Created sample authors')
  const issues = [
    {
      issueNumber: 18642,
      date: '2026-12-23',
      pdfUrl: '/api/pdf?file=AlAfaQ.No.177.pdf',
      coverImage: '',
      isPremium: false,
    },
    {
      issueNumber: 18641,
      date: '2026-12-22',
      pdfUrl: '/api/pdf?file=AlAfaQ.No.176.pdf',
      coverImage: '',
      isPremium: false,
    },
  ]
  for (const issue of issues) {
    await prisma.issue.upsert({
      where: { issueNumber: issue.issueNumber },
      update: {
        date: issue.date,
        pdfUrl: issue.pdfUrl,
        coverImage: issue.coverImage,
        isPremium: issue.isPremium,
      },
      create: issue,
    })
  }
  console.log('✅ Created sample issues')
  const settings = [
    { key: 'site_name', value: 'الآفاق', type: 'STRING' as const, description: 'Site name' },
    { key: 'site_description', value: 'موقع الآفاق الإخباري', type: 'STRING' as const, description: 'Site description' },
    { key: 'posts_per_page', value: '12', type: 'NUMBER' as const, description: 'Number of posts per page' },
    {
      key: 'breaking_news_enabled',
      value: 'true',
      type: 'BOOLEAN' as const,
      description: 'Enable breaking news ticker',
    },
    { key: 'allow_comments', value: 'true', type: 'BOOLEAN' as const, description: 'Allow user comments' },
    { key: 'require_comment_approval', value: 'true', type: 'BOOLEAN' as const, description: 'Require admin approval for comments' },
  ]
  for (const setting of settings) {
    await prisma.siteSetting.upsert({
      where: { key: setting.key },
      update: {},
      create: setting,
    })
  }
  console.log('✅ Created site settings')
  console.log('🎉 Database seed completed successfully!')
}
main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })