'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button, buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ArrowLeft, Save, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { useLanguage } from '@/lib/i18n/language-context'
import { readApiError } from '@/lib/admin-client'
import SafeImage from '@/components/admin/SafeImage'
import { slugify } from '@/lib/slug'

export default function NewAuthorPage() {
  const router = useRouter()
  const { t } = useLanguage()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [slugTouched, setSlugTouched] = useState(false)
  const [form, setForm] = useState({
    name: '',
    slug: '',
    email: '',
    title: '',
    bio: '',
    avatar: '',
    isActive: true,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/admin/authors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          avatar: form.avatar || null,
        }),
      })

      if (res.ok) {
        router.push('/admin/authors')
      } else {
        setError(await readApiError(res, t, t('authors.failedCreate')))
      }
    } catch {
      setError(t('authors.failedCreate'))
    } finally {
      setLoading(false)
    }
  }

  const updateField = (field: string, value: string | boolean) => {
    if (field === 'name' && typeof value === 'string' && !slugTouched) {
      setForm(prev => ({ ...prev, name: value, slug: value.trim() ? slugify(value, 'author') : '' }))
      return
    }
    if (field === 'slug' && typeof value === 'string') {
      setSlugTouched(value.trim().length > 0)
    }
    setForm(prev => ({ ...prev, [field]: value }))
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/admin/authors" className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900">
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          {t('authors.backTo')}
        </Link>
        <h1 className="text-xl font-semibold">{t('authors.newTitle')}</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t('authors.details')}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="author-name" className="block text-sm font-medium text-gray-700 mb-1">{t('form.name')}</label>
                <Input
                  id="author-name"
                  required
                  value={form.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  placeholder={t('form.placeholders.authorName')}
                />
              </div>
              <div>
                <label htmlFor="author-slug" className="block text-sm font-medium text-gray-700 mb-1">{t('form.slug')}</label>
                <Input
                  id="author-slug"
                  value={form.slug}
                  onChange={(e) => updateField('slug', e.target.value)}
                  placeholder={t('form.placeholders.authorSlug')}
                />
                <p className="mt-1 text-xs text-gray-500">{t('form.slugAutoHint')}</p>
              </div>
              <div>
                <label htmlFor="author-email" className="block text-sm font-medium text-gray-700 mb-1">{t('form.emailOptional')}</label>
                <Input
                  id="author-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  placeholder={t('form.placeholders.authorEmail')}
                />
              </div>
              <div>
                <label htmlFor="author-title" className="block text-sm font-medium text-gray-700 mb-1">{t('form.titlePlain')}</label>
                <Input
                  id="author-title"
                  value={form.title}
                  onChange={(e) => updateField('title', e.target.value)}
                  placeholder={t('form.placeholders.writerTitle')}
                />
              </div>
              <div className="md:col-span-2">
                <label htmlFor="author-avatar" className="block text-sm font-medium text-gray-700 mb-1">{t('form.avatar')}</label>
                <Input
                  id="author-avatar"
                  type="url"
                  value={form.avatar}
                  onChange={(e) => updateField('avatar', e.target.value)}
                  placeholder={t('form.placeholders.https')}
                />
                {form.avatar && (
                  <div className="mt-2 relative w-16 h-16 rounded-full overflow-hidden border border-gray-200">
                    <SafeImage
                      src={form.avatar}
                      alt={t('form.alt.avatarPreview')}
                      className="object-cover"
                    />
                  </div>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="author-bio" className="block text-sm font-medium text-gray-700 mb-1">{t('form.bio')}</label>
              <textarea
                id="author-bio"
                suppressHydrationWarning
                value={form.bio}
                onChange={(e) => updateField('bio', e.target.value)}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder={t('form.placeholders.bio')}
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
              <Link href="/admin/authors" className={buttonVariants({ variant: 'outline' })}>
                {t('common.cancel')}
              </Link>
              <Button type="submit" disabled={loading}>
                {loading ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" aria-hidden="true" />
                ) : (
                  <Save className="w-4 h-4 mr-2" aria-hidden="true" />
                )}
                {loading ? t('common.saving') : t('authors.create')}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

