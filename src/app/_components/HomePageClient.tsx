'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import { Sparkles } from 'lucide-react'
import { Article, Category, BreakingNewsItem } from '@/types/alafaq'
import { FlipbookIssue } from '@/types/flipbook'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyRecord = Record<string, any>
import Header from '@/components/alafaq/Header'
import Footer from '@/components/alafaq/Footer'
import { LatestIssueCard } from '@/components/alafaq/LatestIssueCard'
import { ArticleCard } from '@/components/alafaq/ArticleCard'
import SafeImage from '@/components/alafaq/SafeImage'

interface CategorySection {
  category: Category
  articles: Article[]
}

interface HomePageClientProps {
  initialData: {
    settings: AnyRecord
    featuredArticles: Article[]
    breakingNews: BreakingNewsItem[]
    recentArticles: Article[]
    categories: Category[]
    mostRead?: Article[]
    issues?: FlipbookIssue[]
    sections?: CategorySection[]
  }
}

function formatDateLabel(value: Date | string | null | undefined): string | null {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return date.toLocaleDateString('ar-KW', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
}

function SectionHeading({ id, title, href }: { id: string; title: string; href?: string }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-3 border-b border-brand-border/70 pb-2.5">
      <h2 id={id} className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-brand-text sm:text-xl">
        <span className="inline-block h-5 w-1.5 rounded-full bg-brand-primary sm:h-6" aria-hidden="true" />
        {title}
      </h2>
      {href && (
        <Link
          href={href}
          className="group inline-flex items-center gap-1 rounded-md px-1 py-1 text-xs font-semibold text-brand-primary transition-colors hover:text-[#014a80] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60"
        >
          المزيد
          <span aria-hidden="true" className="transition-transform group-hover:-translate-x-0.5">←</span>
        </Link>
      )}
    </div>
  )
}

function SpotlightPost({ article }: { article: Article }) {
  const isExclusive = article.isPremium
  return (
    <Link
      href={`/article/${article.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-brand-border/70 bg-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-primary/30 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-white"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-gray-100">
        <SafeImage
          src={article.featuredImage || '/images/placeholder.jpg'}
          alt={article.title}
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span
          className="absolute top-1.5 right-1.5 rounded-full px-2 py-0.5 text-[9px] font-bold text-white shadow-sm"
          style={{
            background: isExclusive
              ? 'linear-gradient(135deg, #b45309, #f59e0b)'
              : article.category.gradient,
          }}
        >
          {isExclusive ? 'حصرية' : 'مميزة'}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-2.5">
        <span className="text-[10px] font-semibold text-brand-primary">{article.category.name}</span>
        <h3 className="mt-1 line-clamp-2 text-xs font-bold leading-snug text-brand-text transition-colors group-hover:text-brand-primary">
          {article.title}
        </h3>
      </div>
    </Link>
  )
}

export function HomePageClient({ initialData }: HomePageClientProps) {
  const { featuredArticles, breakingNews, recentArticles, categories, mostRead, issues = [], sections = [] } = initialData
  const visibleSections = sections.filter((section) => section.articles.length > 0).slice(0, 6)

  // Exclusive (premium) and featured posts for the sidebar; falls back to the
  // latest posts so the section is never empty.
  const spotlightPosts = useMemo(() => {
    const pinned = new Set<string | number>()
    const exclusive = [...featuredArticles, ...recentArticles].filter((article) => {
      if (pinned.has(article.id)) return false
      if (!article.isPremium && !article.isFeatured) return false
      pinned.add(article.id)
      return true
    })
    if (exclusive.length > 0) return exclusive.slice(0, 4)

    const seen = new Set<string | number>()
    return [...featuredArticles, ...recentArticles]
      .filter((article) => {
        if (seen.has(article.id)) return false
        seen.add(article.id)
        return true
      })
      .slice(0, 4)
  }, [featuredArticles, recentArticles])

  return (
    <div className="min-h-screen flex flex-col">
      {/* Breaking News Ticker */}
      {breakingNews.length > 0 && (
        <div
          className="relative overflow-hidden bg-gradient-to-l from-red-700 via-red-600 to-red-700 text-white"
          role="region"
          aria-label="الأخبار العاجلة"
        >
          <div className="mx-auto flex max-w-7xl items-center gap-3 px-3 py-2 sm:gap-4 sm:px-4">
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-extrabold tracking-wide shadow-sm sm:text-xs">
              <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/80" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-white" />
              </span>
              عاجل
            </span>
            <div className="relative flex-1 overflow-hidden">
              <div className="flex w-max animate-marquee whitespace-nowrap text-xs will-change-transform hover:[animation-play-state:paused] sm:text-sm">
                {[0, 1].map((copy) => (
                  <div key={copy} className="flex shrink-0 items-center" aria-hidden={copy === 1}>
                    {breakingNews.map((item: BreakingNewsItem, index: number) => (
                      <span key={`${copy}-${item.id}`} className="mx-3 inline-flex items-center gap-3 sm:mx-5">
                        {item.title}
                        {index < breakingNews.length - 1 && (
                          <span className="text-white/50" aria-hidden="true">
                            •
                          </span>
                        )}
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <Header />
      {/* Latest Flipbook Issue */}
      {issues.length > 0 && (
        <div className="mx-auto w-full max-w-7xl px-3 pt-4 sm:px-4 sm:pt-6 lg:px-6">
          <LatestIssueCard issues={issues} />
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 bg-brand-bg-light/40">
        <div className="mx-auto w-full max-w-7xl px-3 py-5 sm:px-4 sm:py-8 lg:px-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
            {/* Main Content Area */}
            <div className="min-w-0 space-y-8 lg:col-span-8">
              {/* Category sections from the database */}
              {visibleSections.map((section, index) => (
                <section key={section.category.id} aria-labelledby={`home-section-${index}`}>
                  <SectionHeading
                    id={`home-section-${index}`}
                    title={section.category.name}
                    href={`/category/${encodeURIComponent(section.category.slug)}`}
                  />
                  <div className="grid grid-cols-2 gap-3 sm:gap-4">
                    {section.articles.slice(0, 8).map((article: Article) => (
                      <ArticleCard key={article.id} article={article} />
                    ))}
                  </div>
                </section>
              ))}

              {/* Fallback to the latest articles when no category sections have content */}
              {visibleSections.length === 0 && recentArticles.length > 0 && (
                <section aria-labelledby="home-latest">
                  <SectionHeading id="home-latest" title="أحدث الأخبار" href="/search" />
                  <div className="grid grid-cols-2 gap-3 sm:gap-4">
                    {recentArticles.slice(0, 8).map((article: Article) => (
                      <ArticleCard key={article.id} article={article} />
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* Sidebar */}
            <aside className="min-w-0 space-y-5 lg:col-span-4" aria-label="الشريط الجانبي">
              {/* Trending Widget */}
              {(mostRead || []).length > 0 && (
                <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-brand-primary via-[#02508a] to-[#013459] text-white shadow-md">
                  <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3.5 sm:px-5">
                    <h3 className="flex items-center gap-2 text-base font-extrabold">
                      <span className="inline-block h-5 w-1.5 rounded-full bg-white/80" aria-hidden="true" />
                      الأكثر قراءة
                    </h3>
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-white/80">
                      Trending
                    </span>
                  </div>
                  <ol className="divide-y divide-white/10 px-4 sm:px-5">
                    {(mostRead || []).slice(0, 5).map((article: Article, index: number) => {
                      const dateLabel = formatDateLabel(article.publishedAt)
                      return (
                        <li key={article.id}>
                          <Link
                            href={`/article/${article.slug}`}
                            className="group flex items-start gap-3 rounded-lg py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                          >
                            <span
                              className="w-5 shrink-0 text-xl font-black leading-none text-white/35 transition-colors group-hover:text-white/75"
                              aria-hidden="true"
                            >
                              {index + 1}
                            </span>
                            <div className="min-w-0 flex-1">
                              <h4 className="line-clamp-2 text-sm font-semibold leading-snug text-white/95 transition-colors group-hover:text-white">
                                {article.title}
                              </h4>
                              {dateLabel && (
                                <time className="mt-1 block text-[11px] text-white/60">{dateLabel}</time>
                              )}
                            </div>
                          </Link>
                        </li>
                      )
                    })}
                  </ol>
                </section>
              )}

              {/* الأقسام + حصرية ومميزة */}
              <section className="overflow-hidden rounded-2xl border border-brand-border/70 bg-white shadow-sm">
                <div className="flex items-center justify-between gap-3 border-b border-brand-border/60 px-4 py-3.5 sm:px-5">
                  <h3 className="flex items-center gap-2 text-base font-extrabold text-brand-text">
                    <span className="inline-block h-5 w-1.5 rounded-full bg-brand-primary" aria-hidden="true" />
                    الأقسام
                  </h3>
                  <span className="text-[11px] font-medium text-gray-400">تصفح سريع</span>
                </div>

                {categories.length > 0 && (
                  <div className="grid grid-cols-2 gap-2 p-4 sm:px-5">
                    {categories.map((category: Category) => (
                      <Link
                        key={category.id}
                        href={`/category/${category.slug}`}
                        className="group flex items-center justify-between gap-2 rounded-lg border border-brand-border/70 bg-brand-bg-light/50 px-2.5 py-2 text-xs font-semibold text-brand-text transition-all hover:border-brand-primary/40 hover:bg-brand-primary/5 hover:text-brand-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60"
                      >
                        <span className="truncate">{category.name}</span>
                        {typeof category.articleCount === 'number' && category.articleCount > 0 && (
                          <span className="shrink-0 rounded-full bg-white px-1.5 py-0.5 text-[10px] font-bold text-gray-400 transition-colors group-hover:text-brand-primary">
                            {category.articleCount}
                          </span>
                        )}
                      </Link>
                    ))}
                  </div>
                )}

                {spotlightPosts.length > 0 && (
                  <div className="border-t border-brand-border/60 bg-gradient-to-b from-brand-bg-light/60 to-white p-4 sm:px-5">
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <h4 className="flex items-center gap-1.5 text-sm font-extrabold text-brand-text">
                        <Sparkles className="h-4 w-4 text-amber-500" aria-hidden="true" />
                        حصرية ومميزة
                      </h4>
                      <span className="text-[11px] font-medium text-gray-400">مختارات التحرير</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      {spotlightPosts.map((article: Article) => (
                        <SpotlightPost key={article.id} article={article} />
                      ))}
                    </div>
                  </div>
                )}
              </section>
            </aside>
          </div>
        </div>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  )
}






