'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button, buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ArrowLeft, Save, Bold, Italic, Underline, List, Heading1, Quote, Link2, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { useLanguage } from '@/lib/i18n/language-context'
import { readApiError } from '@/lib/admin-client'
import SafeImage from '@/components/admin/SafeImage'
import { slugify } from '@/lib/slug'

interface Category {
  id: string
  name: string
}

interface Author {
  id: string
  name: string
}

export default function NewArticlePage() {
  const router = useRouter()
  const { t } = useLanguage()
  const [categories, setCategories] = useState<Category[]>([])
  const [authors, setAuthors] = useState<Author[]>([])
  const [optionsError, setOptionsError] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [slugTouched, setSlugTouched] = useState(false)
  const [form, setForm] = useState({
    title: '',
    slug: '',
    summary: '',
    content: '',
    excerpt: '',
    featuredImage: '',
    categoryId: '',
    authorId: '',
    breakingNews: false,
    isPremium: false,
    isFeatured: false,
    publishedAt: '',
  })

  useEffect(() => {
    let active = true
    const loadOptions = async () => {
      try {
        const [categoriesRes, authorsRes] = await Promise.all([
          fetch('/api/admin/categories'),
          fetch('/api/admin/authors?limit=100'),
        ])
        let loadedCategories: Category[] = []
        let loadedAuthors: Author[] = []
        if (categoriesRes.ok) {
          const data = await categoriesRes.json()
          loadedCategories = data.categories ?? []
          if (active) setCategories(loadedCategories)
        } else if (active) {
          setOptionsError(await readApiError(categoriesRes, t, t('categories.failedLoad')))
        }
        if (authorsRes.ok) {
          const data = await authorsRes.json()
          loadedAuthors = data.authors ?? []
          if (active) setAuthors(loadedAuthors)
        } else if (active) {
          setOptionsError(await readApiError(authorsRes, t, t('authors.failedLoad')))
        }
        if (active) {
          setForm(prev => ({
            ...prev,
            categoryId: prev.categoryId || loadedCategories[0]?.id || '',
            authorId: prev.authorId || loadedAuthors[0]?.id || '',
          }))
        }
      } catch (e) {
        console.error(e)
        if (active) setOptionsError(t('errors.INTERNAL_ERROR'))
      }
    }
    loadOptions()
    return () => {
      active = false
    }
  }, [t])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/admin/articles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          publishedAt: form.publishedAt ? new Date(form.publishedAt).toISOString() : null,
        }),
      })

      if (res.ok) {
        router.push('/admin/articles')
      } else {
        setError(await readApiError(res, t, t('articles.failedCreate')))
      }
    } catch {
      setError(t('articles.failedCreate'))
    } finally {
      setLoading(false)
    }
  }

  const updateField = (field: string, value: string | boolean) => {
    if (field === 'title' && typeof value === 'string' && !slugTouched) {
      setForm(prev => ({ ...prev, title: value, slug: value.trim() ? slugify(value, 'article') : '' }))
      return
    }
    if (field === 'slug' && typeof value === 'string') {
      setSlugTouched(value.trim().length > 0)
    }
    setForm(prev => ({ ...prev, [field]: value }))
  }

  const insertFormat = (before: string, after = '') => {
    const textarea = document.querySelector('textarea[aria-label="content"]') as HTMLTextAreaElement | null
    if (!textarea) return
    const start = textarea.selectionStart ?? 0
    const end = textarea.selectionEnd ?? 0
    const selected = form.content.slice(start, end)
    const next = form.content.slice(0, start) + before + selected + after + form.content.slice(end)
    updateField('content', next)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/admin/articles" className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900">
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          {t('articles.backTo')}
        </Link>
        <h1 className="text-xl font-semibold">{t('articles.newTitle')}</h1>
      </div>

      {optionsError && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2" role="alert">
          {optionsError}
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{t('articles.details')}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="article-title" className="block text-sm font-medium text-gray-700 mb-1">{t('form.title')}</label>
                <Input
                  id="article-title"
                  required
                  value={form.title}
                  onChange={(e) => updateField('title', e.target.value)}
                  placeholder={t('form.placeholders.articleTitle')}
                />
              </div>
              <div>
                <label htmlFor="article-slug" className="block text-sm font-medium text-gray-700 mb-1">{t('form.slug')}</label>
                <Input
                  id="article-slug"
                  value={form.slug}
                  onChange={(e) => updateField('slug', e.target.value)}
                  placeholder={t('form.placeholders.articleSlug')}
                />
                <p className="mt-1 text-xs text-gray-500">{t('form.slugAutoHint')}</p>
              </div>
              <div>
                <label htmlFor="article-category" className="block text-sm font-medium text-gray-700 mb-1">{t('form.category')}</label>
                <select
                  id="article-category"
                  value={form.categoryId}
                  onChange={(e) => updateField('categoryId', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">{t('common.selectCategory')}</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="article-author" className="block text-sm font-medium text-gray-700 mb-1">{t('form.author')}</label>
                <select
                  id="article-author"
                  value={form.authorId}
                  onChange={(e) => updateField('authorId', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">{t('common.selectAuthor')}</option>
                  {authors.map(a => (
                    <option key={a.id} value={a.id}>{a.name}</option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-2">
                <label htmlFor="article-featured-image" className="block text-sm font-medium text-gray-700 mb-1">{t('form.featuredImage')}</label>
                <Input
                  id="article-featured-image"
                  type="text"
                  inputMode="url"
                  value={form.featuredImage}
                  onChange={(e) => updateField('featuredImage', e.target.value)}
                  placeholder={t('form.placeholders.https')}
                />
                {form.featuredImage && (
                  <div className="mt-2 relative w-full h-64 overflow-hidden rounded border border-gray-200">
                    <SafeImage
                      src={form.featuredImage}
                      alt={t('form.alt.featuredPreview')}
                      className="object-cover"
                    />
                  </div>
                )}
              </div>
              <div>
                <label htmlFor="article-published-at" className="block text-sm font-medium text-gray-700 mb-1">{t('form.publishDate')}</label>
                <Input
                  id="article-published-at"
                  type="datetime-local"
                  value={form.publishedAt}
                  onChange={(e) => updateField('publishedAt', e.target.value)}
                />
              </div>
            </div>

            <div>
              <label htmlFor="article-summary" className="block text-sm font-medium text-gray-700 mb-1">{t('form.summary')}</label>
              <textarea
                id="article-summary"
                suppressHydrationWarning
                value={form.summary}
                onChange={(e) => updateField('summary', e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder={t('form.placeholders.briefSummary')}
              />
            </div>

            <div>
              <label htmlFor="article-excerpt" className="block text-sm font-medium text-gray-700 mb-1">{t('form.excerpt')}</label>
              <textarea
                id="article-excerpt"
                suppressHydrationWarning
                value={form.excerpt}
                onChange={(e) => updateField('excerpt', e.target.value)}
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder={t('form.placeholders.shortExcerpt')}
              />
            </div>

            <div>
              <label htmlFor="article-content" className="block text-sm font-medium text-gray-700 mb-1">{t('form.content')}</label>
              <div className="border border-gray-300 rounded-md overflow-hidden">
                <div className="flex items-center gap-1 p-1 bg-gray-50 border-b border-gray-200 flex-wrap">
                  <button type="button" className="p-1.5 rounded hover:bg-gray-200" onClick={() => insertFormat('**', '**')} title={t('form.toolbar.bold')} aria-label={t('form.toolbar.bold')}>
                    <Bold className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button type="button" className="p-1.5 rounded hover:bg-gray-200" onClick={() => insertFormat('*', '*')} title={t('form.toolbar.italic')} aria-label={t('form.toolbar.italic')}>
                    <Italic className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button type="button" className="p-1.5 rounded hover:bg-gray-200" onClick={() => insertFormat('<u>', '</u>')} title={t('form.toolbar.underline')} aria-label={t('form.toolbar.underline')}>
                    <Underline className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button type="button" className="p-1.5 rounded hover:bg-gray-200" onClick={() => insertFormat('\n> ')} title={t('form.toolbar.quote')} aria-label={t('form.toolbar.quote')}>
                    <Quote className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button type="button" className="p-1.5 rounded hover:bg-gray-200" onClick={() => insertFormat('# ')} title={t('form.toolbar.heading')} aria-label={t('form.toolbar.heading')}>
                    <Heading1 className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button type="button" className="p-1.5 rounded hover:bg-gray-200" onClick={() => insertFormat('- ')} title={t('form.toolbar.list')} aria-label={t('form.toolbar.list')}>
                    <List className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button type="button" className="p-1.5 rounded hover:bg-gray-200" onClick={() => insertFormat('[', '](url)')} title={t('form.toolbar.link')} aria-label={t('form.toolbar.link')}>
                    <Link2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
                <textarea
                  id="article-content"
                  suppressHydrationWarning
                  value={form.content}
                  onChange={(e) => updateField('content', e.target.value)}
                  rows={12}
                  aria-label="content"
                  className="w-full px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary font-mono"
                  placeholder={t('form.placeholders.contentHtml')}
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-6">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  suppressHydrationWarning
                  checked={form.breakingNews}
                  onChange={(e) => updateField('breakingNews', e.target.checked)}
                  className="rounded"
                />
                {t('common.breakingNews')}
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  suppressHydrationWarning
                  checked={form.isPremium}
                  onChange={(e) => updateField('isPremium', e.target.checked)}
                  className="rounded"
                />
                {t('common.premium')}
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  suppressHydrationWarning
                  checked={form.isFeatured}
                  onChange={(e) => updateField('isFeatured', e.target.checked)}
                  className="rounded"
                />
                {t('common.featured')}
              </label>
            </div>

            {error && <p className="text-sm text-red-600" role="alert">{error}</p>}

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-4">
              <Link href="/admin/articles" className={buttonVariants({ variant: 'outline' })}>
                {t('common.cancel')}
              </Link>
              <Button type="submit" disabled={loading}>
                {loading ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" aria-hidden="true" />
                ) : (
                  <Save className="w-4 h-4 mr-2" aria-hidden="true" />
                )}
                {loading ? t('common.saving') : t('articles.create')}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

