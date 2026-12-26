'use client'
// Data-fetching effects set loading/error state on mount; this pattern is intentional.
/* eslint-disable react-hooks/set-state-in-effect */


import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ArrowLeft, Save } from 'lucide-react'
import Link from 'next/link'
import { useLanguage } from '@/lib/i18n/language-context'

export default function EditCategoryPage() {
  const router = useRouter()
  const params = useParams()
  const categoryId = params.id as string
  const { t } = useLanguage()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    name: '',
    slug: '',
    description: '',
    color: '#005C9C',
    gradient: 'linear-gradient(to left bottom, #005C9C, #4EA5F0)',
    isActive: true,
  })

  const fetchCategory = async () => {
    try {
      const res = await fetch(`/api/admin/categories/${categoryId}`)
      const data = await res.json()
      if (res.ok) {
        setForm({
          name: data.name,
          slug: data.slug,
          description: data.description || '',
          color: data.color || '#005C9C',
          gradient: data.gradient || 'linear-gradient(to left bottom, #005C9C, #4EA5F0)',
          isActive: data.isActive ?? true,
        })
      } else {
        setError(data.error || t('categories.failedLoad'))
      }
    } catch {
      setError(t('categories.failedLoad'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCategory()
  }, [categoryId])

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
        const data = await res.json()
        setError(data.error || t('categories.failedUpdate'))
      }
    } catch {
      setError(t('categories.failedUpdate'))
    } finally {
      setSaving(false)
    }
  }

  const updateField = (field: string, value: string | boolean) => {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  if (loading) {
    return <div className="text-center py-8 text-gray-500">{t('common.loading')}</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link href="/admin/categories" className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900">
          <ArrowLeft className="w-4 h-4" />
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
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('form.name')}</label>
                <Input
                  required
                  value={form.name}
                  onChange={(e) => updateField('name', e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('form.slugRequired')}</label>
                <Input
                  required
                  value={form.slug}
                  onChange={(e) => updateField('slug', e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('form.color')}</label>
                <div className="flex items-center gap-3">
                  <Input
                    type="color"
                    value={form.color}
                    onChange={(e) => updateField('color', e.target.value)}
                    className="w-16 h-10 p-1"
                  />
                  <span className="text-xs text-gray-500 font-mono">{form.color}</span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('form.gradientPreview')}</label>
                <div
                  className="h-10 rounded-md border border-gray-200"
                  style={{ background: form.gradient }}
                />
                <Input
                  value={form.gradient}
                  onChange={(e) => updateField('gradient', e.target.value)}
                  placeholder={t('form.placeholders.gradient')}
                  className="mt-2"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('form.description')}</label>
              <textarea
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

            {error && <p className="text-sm text-red-600">{error}</p>}

            <div className="flex justify-end gap-3 pt-4">
              <Link href="/admin/categories">
                <Button type="button" variant="outline">{t('common.cancel')}</Button>
              </Link>
              <Button type="submit" disabled={saving}>
                <Save className="w-4 h-4 mr-2" />
                {saving ? t('common.saving') : t('categories.saveChanges')}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}