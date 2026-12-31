'use client'
// Data-fetching effects set loading/error state on mount; this pattern is intentional.
/* eslint-disable react-hooks/set-state-in-effect */

import { useCallback, useEffect, useRef, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Edit, Trash2, FileText, Loader2, RotateCw } from 'lucide-react'
import { useLanguage } from '@/lib/i18n/language-context'
import { readApiError } from '@/lib/admin-client'

interface Issue {
  id: string
  date: string
  issueNumber: number
  pdfUrl: string
  coverImage: string
  isPremium: boolean
  createdAt?: string
}

interface IssueForm {
  issueNumber: string
  date: string
  isPremium: boolean
}

const MAX_FILE_BYTES = 50 * 1024 * 1024

function todayYMD(): string {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return [now.getFullYear(), month, day].join('-')
}

export default function AdminIssuesPage() {
  const { t } = useLanguage()
  const [pdfUrl, setPdfUrl] = useState('')
  const [issues, setIssues] = useState<Issue[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [form, setForm] = useState<IssueForm>({ issueNumber: '', date: '', isPremium: false })
  const [file, setFile] = useState<File | null>(null)
  const formRef = useRef<HTMLDivElement>(null)

  const fetchIssues = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const response = await fetch('/api/admin/issues')
      if (response.ok) {
        const data = await response.json()
        const loaded: Issue[] = data.issues ?? []
        setIssues(loaded)
        setForm(prev => {
          if (prev.issueNumber || prev.date) return prev
          const nextNumber = loaded.reduce((max, item) => Math.max(max, item.issueNumber), 0) + 1
          const today = todayYMD()
          return { issueNumber: String(nextNumber), date: today, isPremium: false }
        })
      } else {
        setLoadError(await readApiError(response, t, t('issues.failedLoad')))
      }
    } catch (e) {
      console.error('Error fetching issues:', e)
      setLoadError(t('issues.failedLoad'))
    } finally {
      setLoading(false)
    }
  }, [t])

  useEffect(() => {
    fetchIssues()
  }, [fetchIssues])

  const resetForm = () => {
    const nextNumber = issues.reduce((max, item) => Math.max(max, item.issueNumber), 0) + 1
    const today = todayYMD()
    setForm({ issueNumber: String(nextNumber), date: today, isPremium: false })
    setFile(null)
    setPdfUrl('')
    setEditingId(null)
    if (formRef.current) {
      const input = formRef.current.querySelector('input[type="file"]') as HTMLInputElement | null
      if (input) input.value = ''
    }
  }

  const handleEdit = (issue: Issue) => {
    setError('')
    setSuccess('')
    setEditingId(issue.id)
    setForm({ issueNumber: String(issue.issueNumber), date: issue.date, isPremium: issue.isPremium })
    setFile(null)
    requestAnimationFrame(() => formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!file && !pdfUrl.trim()) {
      setError(t('issues.pdfRequiredHint'))
      return
    }
    if (file && file.type !== 'application/pdf') {
      setError(t('errors.INVALID_FILE_TYPE'))
      return
    }
    if (file && (file.size <= 0 || file.size > MAX_FILE_BYTES)) {
      setError(t('errors.INVALID_FILE_SIZE'))
      return
    }

    setSubmitting(true)
    try {
      const formData = new FormData()
      formData.append('issueNumber', form.issueNumber)
      formData.append('date', form.date)
      formData.append('isPremium', String(form.isPremium))
      if (file) formData.append('file', file)
      else formData.append('pdfUrl', pdfUrl.trim())

      const response = await fetch('/api/admin/issues', {
        method: 'POST',
        body: formData,
      })
      if (response.ok) {
        setSuccess(t('issues.created'))
        resetForm()
        if (formRef.current) {
          const input = formRef.current.querySelector('input[type="file"]') as HTMLInputElement | null
          if (input) input.value = ''
        }
        await fetchIssues()
      } else {
        setError(await readApiError(response, t, t('issues.failedCreate')))
      }
    } catch {
      setError(t('issues.failedCreate'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingId) return
    setError('')
    setSuccess('')
    setSubmitting(true)
    try {
      const response = await fetch(`/api/admin/issues/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(form.date ? { date: form.date } : {}),
          ...(form.issueNumber ? { issueNumber: Number(form.issueNumber) } : {}),
          isPremium: form.isPremium,
        }),
      })
      if (response.ok) {
        setSuccess(t('issues.updated'))
        resetForm()
        await fetchIssues()
      } else {
        setError(await readApiError(response, t, t('issues.failedUpdate')))
      }
    } catch {
      setError(t('issues.failedUpdate'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (issueId: string) => {
    if (!confirm(t('issues.confirmDelete'))) return
    setError('')
    setSuccess('')
    setDeletingId(issueId)
    try {
      const response = await fetch(`/api/admin/issues/${issueId}`, {
        method: 'DELETE',
      })
      if (response.ok) {
        setSuccess(t('issues.deleted'))
        if (editingId === issueId) resetForm()
        await fetchIssues()
      } else {
        setError(await readApiError(response, t, t('issues.failedDelete')))
      }
    } catch {
      setError(t('issues.failedDelete'))
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div ref={formRef}>
        <Card>
          <CardHeader>
            <CardTitle>{editingId ? t('issues.editTitle') : t('issues.addNew')}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={editingId ? handleUpdate : handleCreate} className="space-y-4 max-w-xl">
              <div>
                <label htmlFor="issue-number" className="block text-sm font-medium text-gray-700 mb-1">{t('issues.number')}</label>
                <Input
                  id="issue-number"
                  type="number"
                  min={1}
                  value={form.issueNumber}
                  onChange={(e) => setForm({ ...form, issueNumber: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="issue-date" className="block text-sm font-medium text-gray-700 mb-1">{t('issues.date')}</label>
                <Input
                  id="issue-date"
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  id="issue-premium"
                  type="checkbox"
                  checked={form.isPremium}
                  onChange={(e) => setForm({ ...form, isPremium: e.target.checked })}
                  className="h-4 w-4"
                />
                <label htmlFor="issue-premium" className="text-sm text-gray-700">{t('issues.premium')}</label>
              </div>
              {!editingId && (
                <div>
                  <label htmlFor="issue-pdf" className="block text-sm font-medium text-gray-700 mb-1">{t('issues.pdfFile')}</label>
                  <input
                    id="issue-pdf"
                    type="file"
                    required={!pdfUrl.trim()}
                    disabled={!!pdfUrl.trim()}
                    accept="application/pdf"
                    onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                    className="block w-full text-sm text-gray-600 file:mr-3 file:rounded-md file:border-0 file:bg-gray-100 file:px-3 file:py-1.5 file:text-sm file:font-medium hover:file:bg-gray-200"
                  />
                  <label htmlFor="issue-pdf-url" className="mt-3 mb-1 block text-sm font-medium text-gray-700">
                    أو رابط ملف PDF على Backblaze B2
                  </label>
                  <input
                    id="issue-pdf-url"
                    type="url"
                    dir="ltr"
                    pattern="https://s3\.[a-z0-9\-]+\.backblazeb2\.com/.+"
                    placeholder="https://s3.us-west-004.backblazeb2.com/bucket/pdf/issue.pdf"
                    value={pdfUrl}
                    disabled={!!file}
                    onChange={(e) => setPdfUrl(e.target.value)}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm disabled:bg-gray-100"
                  />
                </div>
              )}
              <div className="flex flex-col-reverse sm:flex-row gap-2">
                <Button type="submit" disabled={submitting}>
                  {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" aria-hidden="true" />}
                  {editingId ? t('issues.saveChanges') : t('issues.create')}
                </Button>
                {editingId && (
                  <Button type="button" variant="outline" onClick={resetForm} disabled={submitting}>
                    {t('common.cancel')}
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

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
          <CardTitle>{t('issues.count', { count: issues.length })}</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-gray-500" role="status">{t('common.loading')}</div>
          ) : loadError ? (
            <div className="flex flex-col items-center gap-3 py-8 text-center">
              <p className="text-sm text-red-600" role="alert">{loadError}</p>
              <Button type="button" variant="outline" onClick={() => fetchIssues()}>
                <RotateCw className="w-4 h-4" aria-hidden="true" />
                {t('common.retry')}
              </Button>
            </div>
          ) : issues.length === 0 ? (
            <div className="text-center py-8 text-gray-500">{t('issues.noIssues')}</div>
          ) : (
            <div className="space-y-3">
              {issues.map((issue) => (
                <div
                  key={issue.id}
                  className="flex flex-col gap-3 p-3 border border-gray-200 rounded-lg sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <FileText className="w-5 h-5 text-gray-400 shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium">
                        {t('issues.title')} {issue.issueNumber}
                      </p>
                      <p className="text-xs text-gray-500" dir="ltr">{issue.date}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 self-end sm:self-auto">
                    {issue.isPremium && (
                      <span className="text-xs font-medium bg-amber-100 text-amber-800 px-2 py-1 rounded-md border border-amber-200">
                        {t('issues.premium')}
                      </span>
                    )}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(issue)}
                    >
                      <Edit className="w-4 h-4 mr-2" aria-hidden="true" />
                      {t('common.edit')}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-red-600 hover:text-red-700"
                      onClick={() => handleDelete(issue.id)}
                      disabled={deletingId === issue.id}
                      aria-label={`${t('common.delete')}: ${issue.issueNumber}`}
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



