'use client'

// Data-fetching effects set loading/error state on mount; this pattern is intentional.
/* eslint-disable react-hooks/set-state-in-effect */

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button, buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Plus,
  Search,
  Edit,
  Trash2,
  RotateCw,
} from 'lucide-react'
import Link from 'next/link'
import { useLanguage } from '@/lib/i18n/language-context'
import { readApiError } from '@/lib/admin-client'

interface Author {
  id: string
  name: string
  slug: string
  email: string
  title: string
  bio: string
  articleCount: number
  isActive: boolean
  createdAt: string
}

export default function AdminAuthorsPage() {
  const { t } = useLanguage()
  const [authors, setAuthors] = useState<Author[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [actionError, setActionError] = useState('')
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  const fetchAuthors = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const response = await fetch('/api/admin/authors?limit=100')
      if (response.ok) {
        const data = await response.json()
        setAuthors(data.authors ?? [])
      } else {
        setLoadError(await readApiError(response, t, t('authors.failedLoad')))
      }
    } catch (error) {
      console.error('Error fetching authors:', error)
      setLoadError(t('authors.failedLoad'))
    } finally {
      setLoading(false)
    }
  }, [t])

  useEffect(() => {
    fetchAuthors()
  }, [fetchAuthors])

  const handleDelete = async (authorId: string) => {
    if (!confirm(t('authors.confirmDelete'))) {
      return
    }

    setActionError('')
    setDeletingId(authorId)
    try {
      const response = await fetch(`/api/admin/authors/${authorId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        setAuthors((current) => current.filter((author) => author.id !== authorId))
      } else {
        setActionError(await readApiError(response, t, t('authors.failedDelete')))
      }
    } catch (error) {
      console.error('Error deleting author:', error)
      setActionError(t('authors.failedDelete'))
    } finally {
      setDeletingId(null)
    }
  }

  const filteredAuthors = authors.filter(author =>
    author.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (author.email ?? '').toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" aria-hidden="true" />
          <Input
            placeholder={t('authors.searchPlaceholder')}
            aria-label={t('authors.searchPlaceholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Link href="/admin/authors/new" className={`${buttonVariants()} w-full sm:w-auto`}>
          <Plus className="w-4 h-4 mr-2" aria-hidden="true" />
          {t('authors.newAuthor')}
        </Link>
      </div>

      {actionError && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2" role="alert">
          {actionError}
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{t('authors.title', { count: filteredAuthors.length })}</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-gray-500" role="status">{t('common.loading')}</div>
          ) : loadError ? (
            <div className="flex flex-col items-center gap-3 py-8 text-center">
              <p className="text-sm text-red-600" role="alert">{loadError}</p>
              <Button type="button" variant="outline" onClick={() => fetchAuthors()}>
                <RotateCw className="w-4 h-4" aria-hidden="true" />
                {t('common.retry')}
              </Button>
            </div>
          ) : filteredAuthors.length === 0 ? (
            <div className="text-center py-8 text-gray-500">{t('authors.noAuthors')}</div>
          ) : (
            <div className="space-y-3">
              {filteredAuthors.map((author) => (
                <div
                  key={author.id}
                  className="flex flex-col gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-blue-400 text-white flex items-center justify-center text-lg font-medium flex-shrink-0">
                      {author.name[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h3 className="text-sm font-medium text-gray-900 truncate max-w-full">
                          {author.name}
                        </h3>
                        <Badge variant={author.isActive ? 'default' : 'secondary'}>
                          {author.isActive ? t('common.active') : t('common.inactive')}
                        </Badge>
                      </div>
                      {author.title && <p className="text-xs text-gray-500 mb-1">{author.title}</p>}
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
                        {author.email && <span>{author.email}</span>}
                        {author.email && <span aria-hidden="true">•</span>}
                        <span>{t('authors.articles', { count: author.articleCount })}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0 self-end sm:self-auto">
                    <Link
                      href={`/admin/authors/${author.id}/edit`}
                      className={buttonVariants({ variant: 'ghost', size: 'sm' })}
                      aria-label={`${t('common.edit')}: ${author.name}`}
                      title={t('common.edit')}
                    >
                      <Edit className="w-4 h-4" aria-hidden="true" />
                    </Link>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(author.id)}
                      disabled={deletingId === author.id}
                      className="text-red-600 hover:text-red-700"
                      aria-label={`${t('common.delete')}: ${author.name}`}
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

