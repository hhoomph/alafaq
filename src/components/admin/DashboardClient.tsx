'use client'
// Data-fetching effects set loading/error state on mount; this pattern is intentional.
/* eslint-disable react-hooks/set-state-in-effect */

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  FileText,
  Users,
  Eye,
  MessageSquare,
  TrendingUp,
  Calendar,
  RotateCw,
} from 'lucide-react'
import { useLanguage } from '@/lib/i18n/language-context'
import { readApiError } from '@/lib/admin-client'

interface DashboardStats {
  totalArticles: number
  publishedArticles: number
  draftArticles: number
  totalUsers: number
  activeSubscriptions: number
  totalComments: number
  todayViews: number
  totalViews: number
  uniqueVisitors: number
}

interface RecentArticle {
  id: string
  title: string
  slug: string
  createdAt: string
  publishedAt: string | null
  author: { name: string }
  category: { name: string; color?: string | null }
}

interface PopularArticle {
  id: string
  title: string
  slug: string
  views: number
}

interface AnalyticsResponse {
  stats: DashboardStats
  recentArticles: RecentArticle[]
  mostReadArticles: PopularArticle[]
}

export default function AdminDashboardClient() {
  const { t, language } = useLanguage()
  const [data, setData] = useState<AnalyticsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  const dateLocale = language === 'fa' ? 'fa-IR' : 'ar-KW'
  const numberLocale = language === 'fa' ? 'fa-IR' : 'ar-KW'

  const fetchAnalytics = useCallback(async (signal: AbortSignal) => {
    setLoading(true)
    setError('')
    try {
      const response = await fetch('/api/admin/analytics', { signal })
      if (!response.ok) {
        setError(await readApiError(response, t, t('dash.failedLoad')))
        setData(null)
        return
      }
      const payload = (await response.json()) as AnalyticsResponse
      setData(payload)
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return
      setError(t('dash.failedLoad'))
      setData(null)
    } finally {
      setLoading(false)
    }
  }, [t])

  useEffect(() => {
    const controller = new AbortController()
    fetchAnalytics(controller.signal)
    return () => controller.abort()
  }, [fetchAnalytics, reloadKey])

  if (loading) {
    return (
      <div className="space-y-6" role="status" aria-live="polite">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, index) => (
            <Card key={index}>
              <CardContent className="p-6">
                <div className="h-4 w-24 rounded bg-gray-200 animate-pulse" />
                <div className="mt-3 h-8 w-16 rounded bg-gray-200 animate-pulse" />
              </CardContent>
            </Card>
          ))}
        </div>
        <p className="text-center text-sm text-gray-500 py-8">{t('common.loading')}</p>
      </div>
    )
  }

  if (error || !data) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center gap-3 py-12 text-center">
          <p className="text-sm text-red-600" role="alert">{error || t('dash.failedLoad')}</p>
          <Button variant="outline" onClick={() => setReloadKey((value) => value + 1)}>
            <RotateCw className="w-4 h-4" aria-hidden="true" />
            {t('common.retry')}
          </Button>
        </CardContent>
      </Card>
    )
  }

  const { stats } = data
  const statCards = [
    {
      title: t('dash.totalArticles'),
      value: stats.totalArticles,
      icon: FileText,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: t('dash.totalUsers'),
      value: stats.totalUsers,
      icon: Users,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: t('dash.totalViews'),
      value: stats.totalViews,
      icon: Eye,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
    {
      title: t('dash.todayViews'),
      value: stats.todayViews,
      icon: TrendingUp,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
    },
    {
      title: t('dash.comments'),
      value: stats.totalComments,
      icon: MessageSquare,
      color: 'text-pink-600',
      bgColor: 'bg-pink-50',
    },
  ]

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {statCards.map((stat) => (
          <Card key={stat.title}>
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-600">
                    {stat.title}
                  </p>
                  <p className="text-2xl font-bold text-gray-900 mt-2">
                    {stat.value.toLocaleString(numberLocale)}
                  </p>
                </div>
                <div className={`${stat.bgColor} p-3 rounded-lg shrink-0`}>
                  <stat.icon className={`w-6 h-6 ${stat.color}`} aria-hidden="true" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" aria-hidden="true" />
              {t('dash.recentArticles')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data.recentArticles.length === 0 ? (
              <div className="text-center py-8 text-sm text-gray-500">{t('dash.noRecent')}</div>
            ) : (
              <div className="space-y-3">
                {data.recentArticles.map((article) => (
                  <Link
                    key={article.id}
                    prefetch={false}
                    href={`/admin/articles/${article.id}/edit`}
                    className="flex items-start justify-between gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-medium text-gray-900 truncate">
                        {article.title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-1 text-xs text-gray-500">
                        <span>{article.author.name}</span>
                        <span aria-hidden="true">•</span>
                        <span>{article.category.name}</span>
                        <span aria-hidden="true">•</span>
                        <span>
                          {new Date(article.publishedAt ?? article.createdAt).toLocaleDateString(dateLocale, {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                            timeZone: 'UTC',
                          })}
                        </span>
                      </div>
                    </div>
                    {article.publishedAt && (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 shrink-0">
                        {t('common.published')}
                      </span>
                    )}
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" aria-hidden="true" />
              {t('dash.mostPopular')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data.mostReadArticles.length === 0 ? (
              <div className="text-center py-8 text-sm text-gray-500">{t('dash.noPopular')}</div>
            ) : (
              <div className="space-y-3">
                {data.mostReadArticles.map((article, index) => (
                  <Link
                    key={article.id}
                    prefetch={false}
                    href={`/admin/articles/${article.id}/edit`}
                    className="flex items-start justify-between gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <span className="flex-shrink-0 w-6 h-6 flex items-center justify-center bg-primary text-white text-xs font-bold rounded-full">
                        {index + 1}
                      </span>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-medium text-gray-900 truncate">
                          {article.title}
                        </h3>
                        <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                          <span>
                            {article.views.toLocaleString(numberLocale)} {t('common.views')}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
