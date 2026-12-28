'use client'
// Data-fetching effects set loading/error state on mount; this pattern is intentional.
/* eslint-disable react-hooks/set-state-in-effect */

import { useState, useEffect, useCallback } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button, buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ArrowLeft, Save, Loader2, RotateCw } from 'lucide-react'
import Link from 'next/link'
import { useLanguage } from '@/lib/i18n/language-context'
import { isCssGradient, readApiError } from '@/lib/admin-client'
import { slugify } from '@/lib/slug'

export default function EditCategoryPage() {
  const router = useRouter()
  const params = useParams()
  const categoryId = params.id as string
  const { t } = useLanguage()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [loadError, setLoadError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [slugTouched, setSlugTouched] = useState(false)
  const [form, setForm] = useState({
    name: '',
    slug: '',
    description: '',
    color: '#005C9C',
    gradient: 'linear-gradient(to left bottom, #005C9C, #4EA5F0)',
    isActive: true,
  })

  const fetchCategory = useCallback(async (signal: AbortSignal) => {
    setLoading(true)
    setLoadError('')
    try {
      const res = await fetch(`/api/admin/categories/${categoryId}`, { signal })
      if (res.ok) {
        const data = await res.json()
        setSlugTouched(Boolean(data.slug))
        setForm({
          name: data.name ?? '',
          slug: data.slug ?? '',
          description: data.description || '',
          color: data.color || '#005C9C',
          gradient: data.gradient || 'linear-gradient(to left bottom, #005C9C, #4EA5F0)',
          isActive: data.isActive ?? true,
        })
      } else {
        setLoadError(await readApiError(res, t, t('categories.failedLoad')))
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return
      setLoadError(t('categories.failedLoad'))
    } finally {
      setLoading(false)
    }
  }, [categoryId, t])

  useEffect(() => {
    const controller = new AbortController()
    fetchCategory(controller.signal)
    return () => controller.abort()
  }, [fetchCategory, reloadKey])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    try {
      const res = await fetch(`/api/admin/categories/${categoryId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })

      if (res.ok) {
        router.push('/admin/categories')
      } else {
        setError(await readApiError(res, t, t('categories.failedUpdate')))
      }
    } catch {
      setError(t('categories.failedUpdate'))
    } finally {
      setSaving(false)
    }
  }

  const updateField = (field: string, value: string | boolean) => {
    if (field === 'name' && typeof value === 'string' && !slugTouched) {
      setForm(prev => ({ ...prev, name: value, slug: value.trim() ? slugify(value, 'category') : '' }))
      return
    }
    if (field === 'slug' && typeof value === 'string') {
      setSlugTouched(value.trim().length > 0)
    }
    setForm(prev => ({ ...prev, [field]: value }))
  }

  if (loading) {
    return <div className="text-center py-8 text-gray-500" role="status">{t('common.loading')}</div>
  }

  if (loadError) {
    return (
      <div className="space-y-6">
        <Link href="/admin/categories" className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900">
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          {t('categories.backTo')}
        </Link>
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <p className="text-sm text-red-600" role="alert">{loadError}</p>
            <Button type="button" variant="outline" onClick={() => setReloadKey((value) => value + 1)}>
              <RotateCw className="w-4 h-4" aria-hidden="true" />
              {t('common.retry')}
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/admin/categories" className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900">
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          {t('categories.backTo')}
        </Link>
        <h1 className="text-xl font-semibold">{t('categories.editTitle')}</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t('categories.details')}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="category-name" className="block text-sm font-medium text-gray-700 mb-1">{t('form.name')}</label>
                <Input
                  id="category-name"
                  required
                  value={form.name}
                  onChange={(e) => updateField('name', e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="category-slug" className="block text-sm font-medium text-gray-700 mb-1">{t('form.slug')}</label>
                <Input
                  id="category-slug"
                  value={form.slug}
                  onChange={(e) => updateField('slug', e.target.value)}
                  placeholder={t('form.placeholders.categorySlug')}
                />
                <p className="mt-1 text-xs text-gray-500">{t('form.slugAutoHint')}</p>
              </div>
              <div>
                <label htmlFor="category-color" className="block text-sm font-medium text-gray-700 mb-1">{t('form.color')}</label>
                <div className="flex items-center gap-3">
                  <Input
                    id="category-color"
                    type="color"
                    value={form.color}
                    onChange={(e) => updateField('color', e.target.value)}
                    className="w-16 h-10 p-1"
                  />
                  <span className="text-xs text-gray-500 font-mono">{form.color}</span>
                </div>
              </div>
              <div>
                <label htmlFor="category-gradient" className="block text-sm font-medium text-gray-700 mb-1">{t('form.gradientPreview')}</label>
                <div
                  className="h-10 rounded-md border border-gray-200"
                  style={{ background: isCssGradient(form.gradient) ? form.gradient : form.color }}
                />
                <Input
                  id="category-gradient"
                  value={form.gradient}
                  onChange={(e) => updateField('gradient', e.target.value)}
                  placeholder={t('form.placeholders.gradient')}
                  className="mt-2"
                />
              </div>
            </div>

            <div>
              <label htmlFor="category-description" className="block text-sm font-medium text-gray-700 mb-1">{t('form.description')}</label>
              <textarea
                id="category-description"
                suppressHydrationWarning
                value={form.description}
                onChange={(e) => updateField('description', e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                suppressHydrationWarning
                checked={form.isActive}
                onChange={(e) => updateField('isActive', e.target.checked)}
                className="rounded"
              />
              {t('common.active')}
            </label>

            {error && <p className="text-sm text-red-600" role="alert">{error}</p>}

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-4">
              <Link href="/admin/categories" className={buttonVariants({ variant: 'outline' })}>
                {t('common.cancel')}
              </Link>
              <Button type="submit" disabled={saving}>
                {saving ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" aria-hidden="true" />
                ) : (
                  <Save className="w-4 h-4 mr-2" aria-hidden="true" />
                )}
                {saving ? t('common.saving') : t('categories.saveChanges')}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

