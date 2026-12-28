'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button, buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ArrowLeft, Save, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { useLanguage } from '@/lib/i18n/language-context'
import { isCssGradient, readApiError } from '@/lib/admin-client'
import { slugify } from '@/lib/slug'
export default function NewCategoryPage() {
  const router = useRouter()
  const { t } = useLanguage()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [slugTouched, setSlugTouched] = useState(false)
  const [form, setForm] = useState({
    name: '',
    slug: '',
    description: '',
    color: '#005C9C',
    gradient: 'linear-gradient(to left bottom, #005C9C, #4EA5F0)',
    isActive: true,
  })
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/admin/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (res.ok) {
        router.push('/admin/categories')
      } else {
        setError(await readApiError(res, t, t('categories.failedCreate')))
      }
    } catch {
      setError(t('categories.failedCreate'))
    } finally {
      setLoading(false)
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
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/admin/categories" className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900">
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          {t('categories.backTo')}
        </Link>
        <h1 className="text-xl font-semibold">{t('categories.newTitle')}</h1>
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
                  placeholder={t('form.placeholders.categoryName')}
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
                placeholder={t('form.placeholders.categoryDescription')}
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
              <Button type="submit" disabled={loading}>
                {loading ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" aria-hidden="true" />
                ) : (
                  <Save className="w-4 h-4 mr-2" aria-hidden="true" />
                )}
                {loading ? t('common.saving') : t('categories.create')}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
