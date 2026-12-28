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
import { readApiError } from '@/lib/admin-client'

export default function EditUserPage() {
  const router = useRouter()
  const params = useParams()
  const userId = params.id as string
  const { t } = useLanguage()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [loadError, setLoadError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'READER',
    emailVerified: false,
  })

  const fetchUser = useCallback(async (signal: AbortSignal) => {
    setLoading(true)
    setLoadError('')
    try {
      const res = await fetch(`/api/admin/users/${userId}`, { signal })
      if (res.ok) {
        const data = await res.json()
        setForm({
          name: data.name ?? '',
          email: data.email ?? '',
          phone: data.phone || '',
          role: data.role ?? 'READER',
          emailVerified: data.emailVerified ?? false,
        })
      } else {
        setLoadError(await readApiError(res, t, t('users.failedLoad')))
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return
      setLoadError(t('users.failedLoad'))
    } finally {
      setLoading(false)
    }
  }, [userId, t])

  useEffect(() => {
    const controller = new AbortController()
    fetchUser(controller.signal)
    return () => controller.abort()
  }, [fetchUser, reloadKey])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })

      if (res.ok) {
        router.push('/admin/users')
      } else {
        setError(await readApiError(res, t, t('users.failedUpdate')))
      }
    } catch {
      setError(t('users.failedUpdate'))
    } finally {
      setSaving(false)
    }
  }

  const updateField = (field: string, value: string | boolean) => {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  if (loading) {
    return <div className="text-center py-8 text-gray-500" role="status">{t('common.loading')}</div>
  }

  if (loadError) {
    return (
      <div className="space-y-6">
        <Link href="/admin/users" className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900">
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          {t('users.backTo')}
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
        <Link href="/admin/users" className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900">
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          {t('users.backTo')}
        </Link>
        <h1 className="text-xl font-semibold">{t('users.editTitle')}</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t('users.details')}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="user-name" className="block text-sm font-medium text-gray-700 mb-1">{t('form.name')}</label>
                <Input
                  id="user-name"
                  required
                  value={form.name}
                  onChange={(e) => updateField('name', e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="user-email" className="block text-sm font-medium text-gray-700 mb-1">{t('form.email')}</label>
                <Input
                  id="user-email"
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="user-phone" className="block text-sm font-medium text-gray-700 mb-1">{t('form.phone')}</label>
                <Input
                  id="user-phone"
                  value={form.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="user-role" className="block text-sm font-medium text-gray-700 mb-1">{t('form.role')}</label>
                <select
                  id="user-role"
                  value={form.role}
                  onChange={(e) => updateField('role', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="READER">{t('common.reader')}</option>
                  <option value="EDITOR">{t('common.editor')}</option>
                  <option value="ADMIN">{t('common.admin')}</option>
                  <option value="SUPERADMIN">{t('common.superAdmin')}</option>
                </select>
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                suppressHydrationWarning
                checked={form.emailVerified}
                onChange={(e) => updateField('emailVerified', e.target.checked)}
                className="rounded"
              />
              {t('common.emailVerified')}
            </label>

            {error && <p className="text-sm text-red-600" role="alert">{error}</p>}

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-4">
              <Link href="/admin/users" className={buttonVariants({ variant: 'outline' })}>
                {t('common.cancel')}
              </Link>
              <Button type="submit" disabled={saving}>
                {saving ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" aria-hidden="true" />
                ) : (
                  <Save className="w-4 h-4 mr-2" aria-hidden="true" />
                )}
                {saving ? t('common.saving') : t('users.saveChanges')}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
