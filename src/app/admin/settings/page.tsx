'use client'
// Data-fetching effects set loading/error state on mount; this pattern is intentional.
/* eslint-disable react-hooks/set-state-in-effect */

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Save, Plus, Trash2, RotateCw, Loader2 } from 'lucide-react'
import { useLanguage } from '@/lib/i18n/language-context'
import { readApiError } from '@/lib/admin-client'

interface Setting {
  value: string | number | boolean | object | null
  type: string
  description?: string | null
}

export default function AdminSettingsPage() {
  const { t } = useLanguage()
  const [settings, setSettings] = useState<Record<string, Setting>>({})
  const [jsonDrafts, setJsonDrafts] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [saving, setSaving] = useState(false)
  const [deletingKey, setDeletingKey] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [newKey, setNewKey] = useState('')
  const [newValue, setNewValue] = useState('')
  const [newType, setNewType] = useState('STRING')

  const fetchSettings = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const res = await fetch('/api/admin/settings')
      if (res.ok) {
        const data = (await res.json()) as Record<string, Setting>
        setSettings(data)
        const drafts: Record<string, string> = {}
        for (const [key, setting] of Object.entries(data)) {
          if (setting.type === 'JSON') {
            drafts[key] = typeof setting.value === 'string'
              ? setting.value
              : JSON.stringify(setting.value, null, 2)
          }
        }
        setJsonDrafts(drafts)
      } else {
        setLoadError(await readApiError(res, t, t('settings.failedLoad')))
      }
    } catch {
      setLoadError(t('settings.failedLoad'))
    } finally {
      setLoading(false)
    }
  }, [t])

  useEffect(() => {
    fetchSettings()
  }, [fetchSettings])

  const handleSave = async (key: string) => {
    setSaving(true)
    setError('')
    setSuccess('')
    try {
      const setting = settings[key]
      let value: unknown = setting.value

      if (setting.type === 'JSON') {
        const draft = jsonDrafts[key] ?? ''
        try {
          value = JSON.parse(draft)
        } catch {
          setError(t('settings.invalidJson'))
          return
        }
      } else if (setting.type === 'NUMBER') {
        const raw = String(setting.value ?? '').trim()
        if (raw !== '' && !Number.isFinite(Number(raw))) {
          setError(t('settings.invalidNumber'))
          return
        }
        value = raw === '' ? 0 : Number(raw)
      }

      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          key,
          value,
          type: setting.type,
          description: setting.description,
        }),
      })
      if (res.ok) {
        setSuccess(t('settings.saved', { key }))
      } else {
        setError(await readApiError(res, t, t('settings.failedSave')))
      }
    } catch {
      setError(t('settings.failedSave'))
    } finally {
      setSaving(false)
    }
  }

  const handleAdd = async () => {
    const key = newKey.trim()
    if (!key) return
    setError('')
    setSuccess('')

    let value: unknown = newValue
    if (newType === 'NUMBER') {
      const raw = newValue.trim()
      if (raw === '') {
        value = 0
      } else if (!Number.isFinite(Number(raw))) {
        setError(t('settings.invalidNumber'))
        return
      } else {
        value = Number(raw)
      }
    } else if (newType === 'BOOLEAN') {
      const normalized = newValue.trim().toLowerCase()
      if (normalized === '') {
        value = false
      } else if (normalized !== 'true' && normalized !== 'false') {
        setError(t('settings.invalidBoolean'))
        return
      } else {
        value = normalized === 'true'
      }
    } else if (newType === 'JSON') {
      if (newValue.trim() === '') {
        value = {}
      } else {
        try {
          value = JSON.parse(newValue)
        } catch {
          setError(t('settings.invalidJson'))
          return
        }
      }
    }

    setSaving(true)
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, value, type: newType }),
      })
      if (res.ok) {
        setNewKey('')
        setNewValue('')
        setSuccess(t('settings.added', { key }))
        await fetchSettings()
      } else {
        setError(await readApiError(res, t, t('settings.failedAdd')))
      }
    } catch {
      setError(t('settings.failedAdd'))
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (key: string) => {
    if (!confirm(t('settings.confirmDelete'))) return
    setError('')
    setSuccess('')
    setDeletingKey(key)
    try {
      const res = await fetch(`/api/admin/settings?key=${encodeURIComponent(key)}`, {
        method: 'DELETE',
      })
      if (res.ok) {
        setSuccess(t('settings.deleted', { key }))
        setSettings((prev) => {
          const next = { ...prev }
          delete next[key]
          return next
        })
        setJsonDrafts((prev) => {
          const next = { ...prev }
          delete next[key]
          return next
        })
      } else {
        setError(await readApiError(res, t, t('settings.failedDelete')))
      }
    } catch {
      setError(t('settings.failedDelete'))
    } finally {
      setDeletingKey(null)
    }
  }

  const updateSetting = (key: string, field: string, value: string | boolean | number) => {
    setSettings(prev => ({
      ...prev,
      [key]: { ...prev[key], [field]: value },
    }))
  }

  if (loading) {
    return <div className="text-center py-8 text-gray-500" role="status">{t('common.loading')}</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">{t('settings.title')}</h1>
      </div>

      {loadError ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <p className="text-sm text-red-600" role="alert">{loadError}</p>
            <Button type="button" variant="outline" onClick={() => fetchSettings()}>
              <RotateCw className="w-4 h-4" aria-hidden="true" />
              {t('common.retry')}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2" role="alert">
              {error}
            </p>
          )}
          {success && (
            <p className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-md px-3 py-2" role="status">
              {success}
            </p>
          )}

          <Card>
            <CardHeader>
              <CardTitle>{t('settings.addNew')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row gap-3">
                <Input
                  placeholder={t('settings.keyPlaceholder')}
                  aria-label={t('settings.keyPlaceholder')}
                  value={newKey}
                  onChange={(e) => setNewKey(e.target.value)}
                  className="flex-1"
                />
                <Input
                  placeholder={t('settings.valuePlaceholder')}
                  aria-label={t('settings.valuePlaceholder')}
                  value={newValue}
                  onChange={(e) => setNewValue(e.target.value)}
                  className="flex-1"
                />
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value)}
                  aria-label={t('settings.type')}
                  className="px-3 py-2 border border-gray-300 rounded-md text-sm"
                >
                  <option value="STRING">{t('common.string')}</option>
                  <option value="NUMBER">{t('common.number')}</option>
                  <option value="BOOLEAN">{t('common.boolean')}</option>
                  <option value="JSON">{t('common.json')}</option>
                </select>
                <Button type="button" onClick={handleAdd} disabled={saving || !newKey.trim()}>
                  {saving ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" aria-hidden="true" />
                  ) : (
                    <Plus className="w-4 h-4 mr-2" aria-hidden="true" />
                  )}
                  {t('settings.add')}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t('settings.settings', { count: Object.keys(settings).length })}</CardTitle>
            </CardHeader>
            <CardContent>
              {Object.keys(settings).length === 0 ? (
                <div className="text-center py-8 text-gray-500">{t('settings.noSettings')}</div>
              ) : (
                <div className="space-y-4">
                  {Object.entries(settings).map(([key, setting]) => (
                    <div key={key} className="p-4 border border-gray-200 rounded-lg">
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="min-w-0">
                          <h3 className="text-sm font-medium text-gray-900 break-all">{key}</h3>
                          {setting.description && (
                            <p className="text-xs text-gray-500">{setting.description}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-xs px-2 py-1 bg-gray-100 rounded text-gray-600">
                            {setting.type}
                          </span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(key)}
                            disabled={deletingKey === key || saving}
                            className="text-red-600 hover:text-red-700"
                            aria-label={`${t('common.delete')}: ${key}`}
                            title={t('common.delete')}
                          >
                            {deletingKey === key ? (
                              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                            ) : (
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            )}
                          </Button>
                        </div>
                      </div>

                      {setting.type === 'BOOLEAN' ? (
                        <label className="flex items-center gap-2 text-sm">
                          <input
                            type="checkbox"
                            suppressHydrationWarning
                            checked={Boolean(setting.value)}
                            onChange={(e) => updateSetting(key, 'value', e.target.checked)}
                            className="rounded"
                          />
                          {t('common.enabled')}
                        </label>
                      ) : setting.type === 'NUMBER' ? (
                        <Input
                          type="number"
                          value={String(setting.value ?? '')}
                          onChange={(e) => updateSetting(key, 'value', e.target.value)}
                        />
                      ) : setting.type === 'JSON' ? (
                        <textarea
                          suppressHydrationWarning
                          value={
                            jsonDrafts[key] ??
                            (typeof setting.value === 'string'
                              ? setting.value
                              : JSON.stringify(setting.value, null, 2))
                          }
                          onChange={(e) => setJsonDrafts((prev) => ({ ...prev, [key]: e.target.value }))}
                          rows={4}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm font-mono"
                        />
                      ) : (
                        <Input
                          value={String(setting.value ?? '')}
                          onChange={(e) => updateSetting(key, 'value', e.target.value)}
                        />
                      )}

                      <div className="flex justify-end mt-3">
                        <Button type="button" size="sm" onClick={() => handleSave(key)} disabled={saving}>
                          {saving ? (
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" aria-hidden="true" />
                          ) : (
                            <Save className="w-4 h-4 mr-2" aria-hidden="true" />
                          )}
                          {t('settings.save')}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}


