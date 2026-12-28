import { Metadata } from "next"
import { HomePageClient } from "./_components/HomePageClient"
import {
  getFeaturedArticles,
  getRecentArticles,
  getBreakingNews,
  getMostReadArticles,
  getCategories,
  getFlipbookIssues,
  getArticlesByCategory,
} from "@/lib/data-adapter"
import { getSiteSettings } from "@/lib/db/queries"

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings()
  const siteName = typeof settings.site_name === 'string' && settings.site_name ? settings.site_name : 'الآفاق'
  const siteDescription =
    typeof settings.site_description === 'string' && settings.site_description
      ? settings.site_description
      : 'موقع الآفاق الإخباري - آخر الأخبار المحلية والعالمية'
  return {
    title: siteName,
    description: siteDescription,
    keywords: ['أخبار', 'صحافة', 'الآفاق', 'الكويت', 'الشرق الأوسط'],
  }
}

export default async function HomePage() {
  const [featuredArticles, recentArticles, breakingNews, mostRead, categories, issues, settings] =
    await Promise.all([
      getFeaturedArticles(),
      getRecentArticles(12),
      getBreakingNews(),
      getMostReadArticles(5),
      getCategories(),
      getFlipbookIssues(),
      getSiteSettings(),
    ])

  // Build homepage sections from the categories managed in the admin panel.
  const sections = await Promise.all(
    categories.map(async (category) => ({
      category,
      articles: await getArticlesByCategory(String(category.id), 8),
    }))
  )

  const data = {
    settings,
    featuredArticles,
    breakingNews,
    recentArticles,
    categories,
    mostRead,
    issues,
    sections,
  }

  return (
    <main className="min-h-screen bg-white">
      <HomePageClient initialData={data} />
    </main>
  )
}

