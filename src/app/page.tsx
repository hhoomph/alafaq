import { Metadata } from 'next'
import { HomePageClient } from './_components/HomePageClient'
import FlipbookSection from '@/components/flipbook/FlipbookSection'
import {
  getFeaturedArticles,
  getRecentArticles,
  getBreakingNews,
  getMostReadArticles,
  getCategories,
} from '@/lib/data-adapter'

export const metadata: Metadata = {
  title: 'الآفاق - موقع الآفاق الإخباري',
  description: 'موقع الآفاق الإخباري - آخر الأخبار المحلية والعالمية',
  keywords: ['أخبار', 'صحافة', 'الآفاق', 'الكويت', 'الشرق الأوسط'],
}

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const [featuredArticles, recentArticles, breakingNews, mostRead, categories] =
    await Promise.all([
      getFeaturedArticles(),
      getRecentArticles(12),
      getBreakingNews(),
      getMostReadArticles(5),
      getCategories(),
    ])

  const data = {
    settings: {},
    featuredArticles,
    breakingNews,
    recentArticles,
    categories,
    mostRead,
  }

  return (
    <main className="min-h-screen bg-white">
      <HomePageClient initialData={data} />
      <section className="border-t border-gray-200 bg-gray-50">
        <div className="mx-auto max-w-7xl px-4 py-8">
          <h2 className="mb-4 text-2xl font-bold text-[#005C9C]">عدد اليوم</h2>
          <FlipbookSection />
        </div>
      </section>
    </main>
  )
}
