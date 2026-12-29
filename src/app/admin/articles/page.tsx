'use client'

// Data-fetching effects set loading/error state on mount; this pattern is intentional.
/* eslint-disable react-hooks/set-state-in-effect */

import { useState, useEffect, useCallback } from 'react'
import type { Prisma } from '@/generated/prisma/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button, buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  RotateCw,
} from 'lucide-react'
import Link from 'next/link'
import { useLanguage } from '@/lib/i18n/language-context'
import { readApiError } from '@/lib/admin-client'

type ArticleWithRelations = Prisma.ArticleGetPayload<{
  include: {
    category: true
    author: true
    tags: { include: { tag: true } }
  }
}>

export default function AdminArticlesPage() {
  const { t, language } = useLanguage()
  const dateLocale = language === 'fa' ? 'fa-IR' : 'ar-KW'
  const [articles, setArticles] = useState<ArticleWithRelations[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [actionError, setActionError] = useState('')
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all')

  const fetchArticles = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const params = new URLSearchParams()
      params.set('status', statusFilter)
      params.set('limit', '50')

      const response = await fetch(`/api/admin/articles?${params}`)
      if (response.ok) {
        const data = await response.json()
        setArticles(data.articles ?? [])
      } else {
        setLoadError(await readApiError(response, t, t('articles.failedLoad')))
      }
    } catch (error) {
      console.error('Error fetching articles:', error)
      setLoadError(t('articles.failedLoad'))
    } finally {
      setLoading(false)
    }
  }, [statusFilter, t])

  useEffect(() => {
    fetchArticles()
  }, [fetchArticles])

  const handleDelete = async (articleId: string) => {
    if (!confirm(t('articles.confirmDelete'))) {
      return
    }

    setActionError('')
    setDeletingId(articleId)
    try {
      const response = await fetch(`/api/admin/articles/${articleId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        setArticles((current) => current.filter((article) => article.id !== articleId))
      } else {
        setActionError(await readApiError(response, t, t('articles.failedDelete')))
      }
    } catch (error) {
      console.error('Error deleting article:', error)
      setActionError(t('articles.failedDelete'))
    } finally {
      setDeletingId(null)
    }
  }

  const filteredArticles = articles.filter(article =>
    article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    article.author.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="space-y-6">
      {/* Actions Bar */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col sm:flex-row gap-2 flex-1">
          <div className="relative flex-1 sm:max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" aria-hidden="true" />
            <Input
              placeholder={t('articles.searchPlaceholder')}
              aria-label={t('articles.searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant={statusFilter === 'all' ? 'default' : 'outline'}
              onClick={() => setStatusFilter('all')}
            >
              {t('common.all')}
            </Button>
            <Button
              type="button"
              variant={statusFilter === 'published' ? 'default' : 'outline'}
              onClick={() => setStatusFilter('published')}
            >
              {t('common.published')}
            </Button>
            <Button
              type="button"
              variant={statusFilter === 'draft' ? 'default' : 'outline'}
              onClick={() => setStatusFilter('draft')}
            >
              {t('common.drafts')}
            </Button>
          </div>
        </div>
        <Link href="/admin/articles/new" className={`${buttonVariants()} w-full sm:w-auto`}>
          <Plus className="w-4 h-4 mr-2" aria-hidden="true" />
          {t('articles.newArticle')}
        </Link>
      </div>

      {actionError && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2" role="alert">
          {actionError}
        </p>
      )}

      {/* Articles Table */}
      <Card>
        <CardHeader>
          <CardTitle>{t('articles.title', { count: filteredArticles.length })}</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-gray-500" role="status">{t('common.loading')}</div>
          ) : loadError ? (
            <div className="flex flex-col items-center gap-3 py-8 text-center">
              <p className="text-sm text-red-600" role="alert">{loadError}</p>
              <Button
                type="button"
                variant="outline"
                onClick={() => fetchArticles()}
              >
                <RotateCw className="w-4 h-4" aria-hidden="true" />
                {t('common.retry')}
              </Button>
            </div>
          ) : filteredArticles.length === 0 ? (
            <div className="text-center py-8 text-gray-500">{t('articles.noArticles')}</div>
          ) : (
            <div className="space-y-3">
              {filteredArticles.map((article) => (
                <div
                  key={article.id}
                  className="flex flex-col gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h3 className="text-sm font-medium text-gray-900 truncate max-w-full">
                        {article.title}
                      </h3>
                      {article.publishedAt ? (
                        <Badge variant="default" className="bg-green-100 text-green-800">
                          {t('common.published')}
                        </Badge>
                      ) : (
                        <Badge variant="secondary">{t('common.draft')}</Badge>
                      )}
                      {article.isFeatured && (
                        <Badge variant="default" className="bg-blue-100 text-blue-800">
                          {t('common.featured')}
                        </Badge>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
                      <span>{article.author.name}</span>
                      <span aria-hidden="true">•</span>
                      <span>{article.category.name}</span>
                      <span aria-hidden="true">•</span>
                      <span>{t('articles.views', { count: article.views.toLocaleString() })}</span>
                      <span aria-hidden="true">•</span>
                      <span>
                        {new Date(article.createdAt).toLocaleDateString(dateLocale, { timeZone: 'UTC' })}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0 self-end sm:self-auto">
                    {article.publishedAt && (
                      <Link
                        href={`/article/${article.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={buttonVariants({ variant: 'ghost', size: 'sm' })}
                        aria-label={`${t('common.published')}: ${article.title}`}
                        title={t('common.published')}
                      >
                        <Eye className="w-4 h-4" aria-hidden="true" />
                      </Link>
                    )}
                    <Link
                      href={`/admin/articles/${article.id}/edit`}
                      className={buttonVariants({ variant: 'ghost', size: 'sm' })}
                      aria-label={`${t('common.edit')}: ${article.title}`}
                      title={t('common.edit')}
                    >
                      <Edit className="w-4 h-4" aria-hidden="true" />
                    </Link>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(article.id)}
                      disabled={deletingId === article.id}
                      className="text-red-600 hover:text-red-700"
                      aria-label={`${t('common.delete')}: ${article.title}`}
                      title={t('common.delete')}
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

