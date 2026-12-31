'use client'
// Data-fetching effects set loading/error state on mount; this pattern is intentional.
/* eslint-disable react-hooks/set-state-in-effect */

import { useState, useEffect, useRef, useCallback } from 'react'
import { attachUpload } from '@/lib/admin-upload'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Search,
  Trash2,
  Image as ImageIcon,
  Film,
  Music,
  FileText,
  Upload,
  X,
  RotateCw,
  Loader2,
} from 'lucide-react'
import { useLanguage } from '@/lib/i18n/language-context'
import { readApiError } from '@/lib/admin-client'
import SafeImage from '@/components/admin/SafeImage'

interface MediaItem {
  id: string
  filename: string
  originalName: string
  mimeType: string
  size: number
  url: string
  thumbnailUrl: string | null
  alt: string | null
  caption: string | null
  createdAt: string
  categoryId: string | null
}

interface Category {
  id: string
  name: string
}

export default function AdminMediaPage() {
  const { t, language } = useLanguage()
  const dateLocale = language === 'fa' ? 'fa-IR' : 'ar-KW'
  const [media, setMedia] = useState<MediaItem[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [showUpload, setShowUpload] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [uploadForm, setUploadForm] = useState({
    originalName: '',
    alt: '',
    caption: '',
    categoryId: '',
  })

  const fetchMedia = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const response = await fetch('/api/admin/media')
      if (response.ok) {
        const data = await response.json()
        setMedia(data.media ?? [])
      } else {
        setLoadError(await readApiError(response, t, t('media.failedLoad')))
      }
    } catch (error) {
      console.error('Error fetching media:', error)
      setLoadError(t('media.failedLoad'))
    } finally {
      setLoading(false)
    }
  }, [t])

  const fetchCategories = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/categories')
      if (res.ok) {
        const data = await res.json()
        setCategories(data.categories ?? [])
      }
    } catch (e) {
      console.error(e)
    }
  }, [])

  useEffect(() => {
    fetchMedia()
    fetchCategories()
  }, [fetchMedia, fetchCategories])

  // Close the upload dialog with Escape and prevent background scrolling.
  useEffect(() => {
    if (!showUpload) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !uploading) setShowUpload(false)
    }
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [showUpload, uploading])

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  const openUpload = () => {
    setError('')
    setSuccess('')
    setShowUpload(true)
  }

  const closeUpload = () => {
    if (uploading) return
    setShowUpload(false)
    setError('')
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) {
      setSelectedFile(null)
      setPreviewUrl('')
      return
    }
    if (!/^(image|video|audio)\//.test(file.type)) {
      setError(t('errors.INVALID_MEDIA_TYPE'))
      e.target.value = ''
      setSelectedFile(null)
      setPreviewUrl('')
      return
    }
    if (file.size <= 0 || file.size > 50 * 1024 * 1024) {
      setError(t('errors.INVALID_FILE_SIZE'))
      e.target.value = ''
      setSelectedFile(null)
      setPreviewUrl('')
      return
    }

    setError('')
    setSelectedFile(file)
    setPreviewUrl(file.type.startsWith('image/') ? URL.createObjectURL(file) : '')
    setUploadForm(prev => ({
      ...prev,
      originalName: file.name,
    }))
  }

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!selectedFile) {
      setError(t('media.fileRequired'))
      return
    }

    setUploading(true)
    try {
      const formData = new FormData()
      await attachUpload(formData, 'uploads', selectedFile)
      formData.append('originalName', uploadForm.originalName.trim() || selectedFile.name)
      if (uploadForm.alt.trim()) formData.append('alt', uploadForm.alt.trim())
      if (uploadForm.caption.trim()) formData.append('caption', uploadForm.caption.trim())
      if (uploadForm.categoryId) formData.append('categoryId', uploadForm.categoryId)

      const res = await fetch('/api/admin/media', {
        method: 'POST',
        body: formData,
      })

      if (res.ok) {
        setSuccess(t('media.uploaded'))
        setShowUpload(false)
        setUploadForm({ originalName: '', alt: '', caption: '', categoryId: '' })
        setSelectedFile(null)
        setPreviewUrl('')
        if (fileInputRef.current) fileInputRef.current.value = ''
        await fetchMedia()
      } else {
        setError(await readApiError(res, t, t('media.failedUpload')))
      }
    } catch {
      setError(t('media.failedUpload'))
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async (mediaId: string) => {
    if (!confirm(t('media.confirmDelete'))) {
      return
    }

    setError('')
    setSuccess('')
    setDeletingId(mediaId)
    try {
      const response = await fetch('/api/admin/media', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: mediaId }),
      })

      if (response.ok) {
        setMedia((current) => current.filter((item) => item.id !== mediaId))
      } else {
        setError(await readApiError(response, t, t('media.failedDelete')))
      }
    } catch (error) {
      console.error('Error deleting media:', error)
      setError(t('media.failedDelete'))
    } finally {
      setDeletingId(null)
    }
  }

  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith('image/')) return ImageIcon
    if (mimeType.startsWith('video/')) return Film
    if (mimeType.startsWith('audio/')) return Music
    return FileText
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return `0 ${t('common.bytes')}`
    const k = 1024
    const sizes = [t('common.bytes'), t('common.kb'), t('common.mb'), t('common.gb')]
    const i = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), sizes.length - 1)
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
  }

  const filteredMedia = media.filter(item =>
    item.originalName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.filename.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" aria-hidden="true" />
          <Input
            placeholder={t('media.searchPlaceholder')}
            aria-label={t('media.searchPlaceholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button type="button" onClick={openUpload} className="w-full sm:w-auto">
          <Upload className="w-4 h-4 mr-2" aria-hidden="true" />
          {t('media.uploadMedia')}
        </Button>
      </div>

      {error && !showUpload && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2" role="alert">
          {error}
        </p>
      )}
      {success && (
        <p className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-md px-3 py-2" role="status">
          {success}
        </p>
      )}

      {showUpload && (
        <div
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          onClick={closeUpload}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="media-upload-title"
            className="bg-white rounded-lg w-full max-w-lg max-h-[90dvh] flex flex-col shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b border-gray-200 shrink-0">
              <h2 id="media-upload-title" className="text-lg font-semibold">{t('media.modalTitle')}</h2>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeUpload}
                disabled={uploading}
                className="text-gray-500 hover:text-gray-700 p-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50"
                aria-label={t('common.close')}
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <form onSubmit={handleUpload} className="p-4 space-y-4 overflow-y-auto">
              <div>
                <label htmlFor="media-file" className="block text-sm font-medium text-gray-700 mb-1">{t('media.selectFile')}</label>
                <input
                  id="media-file"
                  ref={fileInputRef}
                  type="file"
                  required
                  suppressHydrationWarning
                  accept="image/*,video/*,audio/*"
                  onChange={handleFileSelect}
                  className="block w-full text-sm text-gray-600 file:mr-3 file:rounded-md file:border-0 file:bg-gray-100 file:px-3 file:py-1.5 file:text-sm file:font-medium hover:file:bg-gray-200"
                />
              </div>
              <div>
                <label htmlFor="media-name" className="block text-sm font-medium text-gray-700 mb-1">{t('media.fileName')}</label>
                <Input
                  id="media-name"
                  value={uploadForm.originalName}
                  placeholder={t('media.fileNameAuto')}
                  onChange={(e) => setUploadForm(prev => ({ ...prev, originalName: e.target.value }))}
                />
              </div>
              <div>
                <label htmlFor="media-alt" className="block text-sm font-medium text-gray-700 mb-1">{t('media.altText')}</label>
                <Input
                  id="media-alt"
                  value={uploadForm.alt}
                  onChange={(e) => setUploadForm(prev => ({ ...prev, alt: e.target.value }))}
                  placeholder={t('media.altPlaceholder')}
                />
              </div>
              <div>
                <label htmlFor="media-caption" className="block text-sm font-medium text-gray-700 mb-1">{t('media.caption')}</label>
                <Input
                  id="media-caption"
                  value={uploadForm.caption}
                  onChange={(e) => setUploadForm(prev => ({ ...prev, caption: e.target.value }))}
                />
              </div>
              <div>
                <label htmlFor="media-category" className="block text-sm font-medium text-gray-700 mb-1">{t('media.category')}</label>
                <select
                  id="media-category"
                  value={uploadForm.categoryId}
                  onChange={(e) => setUploadForm(prev => ({ ...prev, categoryId: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">{t('common.noCategory')}</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              {selectedFile && (
                <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden relative">
                  {previewUrl ? (
                    <SafeImage
                      src={previewUrl}
                      alt={t('form.alt.preview')}
                      className="object-contain"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-gray-400 text-xs px-4 text-center">
                      <span>{t('common.fileSelected')}</span>
                      <span className="truncate max-w-full">{selectedFile.name}</span>
                    </div>
                  )}
                </div>
              )}
              {error && (
                <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2" role="alert">
                  {error}
                </p>
              )}
              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={closeUpload} disabled={uploading}>
                  {t('media.cancel')}
                </Button>
                <Button type="submit" disabled={uploading}>
                  {uploading ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" aria-hidden="true" />
                  ) : (
                    <Upload className="w-4 h-4 mr-2" aria-hidden="true" />
                  )}
                  {uploading ? t('common.uploading') : t('common.upload')}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{t('media.title', { count: filteredMedia.length })}</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-gray-500" role="status">{t('common.loading')}</div>
          ) : loadError ? (
            <div className="flex flex-col items-center gap-3 py-8 text-center">
              <p className="text-sm text-red-600" role="alert">{loadError}</p>
              <Button type="button" variant="outline" onClick={() => fetchMedia()}>
                <RotateCw className="w-4 h-4" aria-hidden="true" />
                {t('common.retry')}
              </Button>
            </div>
          ) : filteredMedia.length === 0 ? (
            <div className="text-center py-8 text-gray-500">{t('media.noMedia')}</div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {filteredMedia.map((item) => {
                const FileIcon = getFileIcon(item.mimeType)
                const isImage = item.mimeType.startsWith('image/')

                return (
                  <div
                    key={item.id}
                    className="group relative border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow"
                  >
                    <div className="aspect-square bg-gray-100 flex items-center justify-center relative">
                      {isImage && item.url ? (
                        <SafeImage
                          src={item.url}
                          alt={item.alt || item.originalName}
                          className="object-cover"
                        />
                      ) : (
                        <FileIcon className="w-12 h-12 text-gray-400" aria-hidden="true" />
                      )}
                    </div>

                    <div className="p-3">
                      <p className="text-sm font-medium text-gray-900 truncate mb-1" title={item.originalName}>
                        {item.originalName}
                      </p>
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>{formatFileSize(item.size)}</span>
                      </div>
                      <p className="text-xs text-gray-400 mt-1">
                        {new Date(item.createdAt).toLocaleDateString(dateLocale, { timeZone: 'UTC' })}
                      </p>
                    </div>

                    <div className="absolute top-2 right-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 focus-within:opacity-100 transition-opacity">
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(item.id)}
                        disabled={deletingId === item.id}
                        className="shadow-lg bg-red-600 hover:bg-red-700 text-white"
                        aria-label={`${t('common.delete')}: ${item.originalName}`}
                        title={t('common.delete')}
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}


