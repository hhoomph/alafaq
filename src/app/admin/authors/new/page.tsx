'use client'

import { useState } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ArrowLeft, Save } from 'lucide-react'
import Link from 'next/link'
import { useLanguage } from '@/lib/i18n/language-context'

export default function NewAuthorPage() {
  const router = useRouter()
  const { t } = useLanguage()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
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
        const data = await res.json()
        setError(data.error || t('authors.failedCreate'))
      }
    } catch {
      setError(t('authors.failedCreate'))
    } finally {
      setLoading(false)
    }
  }

  const updateField = (field: string, value: string | boolean) => {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link href="/admin/authors" className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900">
          <ArrowLeft className="w-4 h-4" />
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
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('form.name')}</label>
                <Input
                  required
                  value={form.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  placeholder={t('form.placeholders.authorName')}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('form.slug')}</label>
                <Input
                  required
                  value={form.slug}
                  onChange={(e) => updateField('slug', e.target.value)}
                  placeholder={t('form.placeholders.authorSlug')}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('form.email')}</label>
                <Input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  placeholder={t('form.placeholders.authorEmail')}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('form.titlePlain')}</label>
                <Input
                  value={form.title}
                  onChange={(e) => updateField('title', e.target.value)}
                  placeholder={t('form.placeholders.writerTitle')}
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('form.avatar')}</label>
                <Input
                  value={form.avatar}
                  onChange={(e) => updateField('avatar', e.target.value)}
                  placeholder={t('form.placeholders.https')}
                />
                {form.avatar && (
                  <div className="mt-2">
                    <Image
                      src={form.avatar}
                      alt={t('form.alt.avatarPreview')}
                      width={64}
                      height={64}
                      className="w-16 h-16 rounded-full object-cover border border-gray-200"
                    />
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('form.bio')}</label>
              <textarea
                required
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

            {error && <p className="text-sm text-red-600">{error}</p>}

            <div className="flex justify-end gap-3 pt-4">
              <Link href="/admin/authors">
                <Button type="button" variant="outline">{t('common.cancel')}</Button>
              </Link>
              <Button type="submit" disabled={loading}>
                <Save className="w-4 h-4 mr-2" />
                {loading ? t('common.saving') : t('authors.create')}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}