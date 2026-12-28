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
  Palette,
  RotateCw,
} from 'lucide-react'
import Link from 'next/link'
import { useLanguage } from '@/lib/i18n/language-context'
import { isCssGradient, readApiError } from '@/lib/admin-client'

interface Category {
  id: string
  name: string
  slug: string
  description: string
  color: string
  gradient: string
  articleCount: number
  isActive: boolean
  createdAt: string
}

export default function AdminCategoriesPage() {
  const { t } = useLanguage()
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [actionError, setActionError] = useState('')
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  const fetchCategories = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const response = await fetch('/api/admin/categories')
      if (response.ok) {
        const data = await response.json()
        setCategories(data.categories ?? [])
      } else {
        setLoadError(await readApiError(response, t, t('categories.failedLoad')))
      }
    } catch (error) {
      console.error('Error fetching categories:', error)
      setLoadError(t('categories.failedLoad'))
    } finally {
      setLoading(false)
    }
  }, [t])

  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  const handleDelete = async (categoryId: string) => {
    if (!confirm(t('categories.confirmDelete'))) {
      return
    }

    setActionError('')
    setDeletingId(categoryId)
    try {
      const response = await fetch(`/api/admin/categories/${categoryId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        setCategories((current) => current.filter((category) => category.id !== categoryId))
      } else {
        setActionError(await readApiError(response, t, t('categories.failedDelete')))
      }
    } catch (error) {
      console.error('Error deleting category:', error)
      setActionError(t('categories.failedDelete'))
    } finally {
      setDeletingId(null)
    }
  }

  const filteredCategories = categories.filter(category =>
    category.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" aria-hidden="true" />
          <Input
            placeholder={t('categories.searchPlaceholder')}
            aria-label={t('categories.searchPlaceholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Link href="/admin/categories/new" className={`${buttonVariants()} w-full sm:w-auto`}>
          <Plus className="w-4 h-4 mr-2" aria-hidden="true" />
          {t('categories.newCategory')}
        </Link>
      </div>

      {actionError && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2" role="alert">
          {actionError}
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{t('categories.title', { count: filteredCategories.length })}</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-gray-500" role="status">{t('common.loading')}</div>
          ) : loadError ? (
            <div className="flex flex-col items-center gap-3 py-8 text-center">
              <p className="text-sm text-red-600" role="alert">{loadError}</p>
              <Button type="button" variant="outline" onClick={() => fetchCategories()}>
                <RotateCw className="w-4 h-4" aria-hidden="true" />
                {t('common.retry')}
              </Button>
            </div>
          ) : filteredCategories.length === 0 ? (
            <div className="text-center py-8 text-gray-500">{t('categories.noCategories')}</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCategories.map((category) => (
                <div
                  key={category.id}
                  className="flex flex-col p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-12 h-12 rounded-lg flex items-center justify-center shrink-0"
                        style={{
                          background: isCssGradient(category.gradient) ? category.gradient : category.color,
                        }}
                      >
                        <Palette className="w-6 h-6 text-white" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-medium text-gray-900 truncate">
                          {category.name}
                        </h3>
                        <p className="text-xs text-gray-500 truncate">/{category.slug}</p>
                      </div>
                    </div>
                    <Badge variant={category.isActive ? 'default' : 'secondary'}>
                      {category.isActive ? t('common.active') : t('common.inactive')}
                    </Badge>
                  </div>

                  <p className="text-sm text-gray-600 mb-3 line-clamp-2 min-h-10">
                    {category.description}
                  </p>

                  <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                    <span>{t('categories.articles', { count: category.articleCount })}</span>
                  </div>

                  <div className="flex items-center gap-2 mt-auto">
                    <Link
                      href={`/admin/categories/${category.id}/edit`}
                      className={`${buttonVariants({ variant: 'outline', size: 'sm' })} flex-1`}
                    >
                      <Edit className="w-4 h-4 mr-2" aria-hidden="true" />
                      {t('common.edit')}
                    </Link>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(category.id)}
                      disabled={deletingId === category.id}
                      className="text-red-600 hover:text-red-700"
                      aria-label={`${t('common.delete')}: ${category.name}`}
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

