'use client'
// Data-fetching effects set loading/error state on mount; this pattern is intentional.
/* eslint-disable react-hooks/set-state-in-effect */


import { useState, useEffect } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ArrowLeft, Save, Bold, Italic, Underline, List, Heading1, Quote, Link2 } from 'lucide-react'
import Link from 'next/link'
import { useLanguage } from '@/lib/i18n/language-context'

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
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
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

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/admin/categories')
      const data = await res.json()
      if (res.ok) setCategories(data.categories)
    } catch (e) { console.error(e) }
  }

  const fetchAuthors = async () => {
    try {
      const res = await fetch('/api/admin/authors')
      const data = await res.json()
      if (res.ok) setAuthors(data.authors)
    } catch (e) { console.error(e) }
  }

  useEffect(() => {
    fetchCategories()
    fetchAuthors()
  }, [])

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
        const data = await res.json()
        setError(data.error || t('articles.failedCreate'))
      }
    } catch {
      setError(t('articles.failedCreate'))
    } finally {
      setLoading(false)
    }
  }

  const updateField = (field: string, value: string | boolean) => {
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
      <div className="flex items-center justify-between">
        <Link href="/admin/articles" className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900">
          <ArrowLeft className="w-4 h-4" />
          {t('articles.backTo')}
        </Link>
        <h1 className="text-xl font-semibold">{t('articles.newTitle')}</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t('articles.details')}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('form.title')}</label>
                <Input
                  required
                  value={form.title}
                  onChange={(e) => updateField('title', e.target.value)}
                  placeholder={t('form.placeholders.articleTitle')}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('form.slugRequired')}</label>
                <Input
                  required
                  value={form.slug}
                  onChange={(e) => updateField('slug', e.target.value)}
                  placeholder={t('form.placeholders.articleSlug')}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('form.category')}</label>
                <select
                  required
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
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('form.author')}</label>
                <select
                  required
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
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('form.featuredImage')}</label>
                <Input
                  required
                  type="url"
                  value={form.featuredImage}
                  onChange={(e) => updateField('featuredImage', e.target.value)}
                  placeholder={t('form.placeholders.https')}
                />
                {form.featuredImage && (
                  <div className="mt-2 relative w-full h-64">
                    <Image
                      src={form.featuredImage}
                      alt={t('form.alt.featuredPreview')}
                      fill
                      sizes="(max-width: 768px) 100vw, 768px"
                      className="object-cover rounded border border-gray-200"
                    />
                  </div>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('form.publishDate')}</label>
                <Input
                  type="datetime-local"
                  value={form.publishedAt}
                  onChange={(e) => updateField('publishedAt', e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('form.summary')}</label>
              <textarea
                required
                suppressHydrationWarning
                value={form.summary}
                onChange={(e) => updateField('summary', e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder={t('form.placeholders.briefSummary')}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('form.excerpt')}</label>
              <textarea
                required
                suppressHydrationWarning
                value={form.excerpt}
                onChange={(e) => updateField('excerpt', e.target.value)}
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder={t('form.placeholders.shortExcerpt')}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('form.content')}</label>
              <div className="border border-gray-300 rounded-md overflow-hidden">
                <div className="flex items-center gap-1 p-1 bg-gray-50 border-b border-gray-200 flex-wrap">
                  <button type="button" className="p-1.5 rounded hover:bg-gray-200" onClick={() => insertFormat('**', '**')} title={t('form.toolbar.bold')}>
                    <Bold className="w-4 h-4" />
                  </button>
                  <button type="button" className="p-1.5 rounded hover:bg-gray-200" onClick={() => insertFormat('*', '*')} title={t('form.toolbar.italic')}>
                    <Italic className="w-4 h-4" />
                  </button>
                  <button type="button" className="p-1.5 rounded hover:bg-gray-200" onClick={() => insertFormat('<u>', '</u>')} title={t('form.toolbar.underline')}>
                    <Underline className="w-4 h-4" />
                  </button>
                  <button type="button" className="p-1.5 rounded hover:bg-gray-200" onClick={() => insertFormat('\n> ')} title={t('form.toolbar.quote')}>
                    <Quote className="w-4 h-4" />
                  </button>
                  <button type="button" className="p-1.5 rounded hover:bg-gray-200" onClick={() => insertFormat('# ')} title={t('form.toolbar.heading')}>
                    <Heading1 className="w-4 h-4" />
                  </button>
                  <button type="button" className="p-1.5 rounded hover:bg-gray-200" onClick={() => insertFormat('- ')} title={t('form.toolbar.list')}>
                    <List className="w-4 h-4" />
                  </button>
                  <button type="button" className="p-1.5 rounded hover:bg-gray-200" onClick={() => insertFormat('[', '](url)')} title={t('form.toolbar.link')}>
                    <Link2 className="w-4 h-4" />
                  </button>
                </div>
                <textarea
                  required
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

            {error && <p className="text-sm text-red-600">{error}</p>}

            <div className="flex justify-end gap-3 pt-4">
              <Link href="/admin/articles">
                <Button type="button" variant="outline">{t('common.cancel')}</Button>
              </Link>
              <Button type="submit" disabled={loading}>
                <Save className="w-4 h-4 mr-2" />
                {loading ? t('common.saving') : t('articles.create')}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}