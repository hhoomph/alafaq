'use client'
// Data-fetching effects set loading/error state on mount; this pattern is intentional.
/* eslint-disable react-hooks/set-state-in-effect */


import { useState, useEffect, useRef } from 'react'
import Image from 'next/image'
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
  X
} from 'lucide-react'
import { useLanguage } from '@/lib/i18n/language-context'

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
  const dateLocale = language === 'fa' ? 'fa-IR' : 'ar-SA'
  const [media, setMedia] = useState<MediaItem[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [showUpload, setShowUpload] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [uploadForm, setUploadForm] = useState({
    originalName: '',
    url: '',
    alt: '',
    caption: '',
    categoryId: '',
  })

  const fetchMedia = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/admin/media')
      const data = await response.json()
      if (response.ok) {
        setMedia(data.media)
      }
    } catch (error) {
      console.error('Error fetching media:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/admin/categories')
      const data = await res.json()
      if (res.ok) setCategories(data.categories)
    } catch {}
  }

  useEffect(() => {
    fetchMedia()
    fetchCategories()
  }, [])

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      setUploadForm(prev => ({
        ...prev,
        originalName: file.name,
        url: event.target?.result as string,
      }))
    }
    reader.readAsDataURL(file)
  }

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault()
    setUploading(true)
    setError('')
    setSuccess('')

    try {
      // Get current user (fallback to first admin user for now)
      let userId = ''
      const usersRes = await fetch('/api/admin/users?limit=1')
      const usersData = await usersRes.json()
      if (usersRes.ok && usersData.users?.[0]) {
        userId = usersData.users[0].id
      }

      if (!userId) {
        setError(t('media.noUserUpload'))
        return
      }

      const mimeType = uploadForm.url.startsWith('data:')
        ? uploadForm.url.split(';')[0].split(':')[1]
        : 'application/octet-stream'

      const sizeEstimate = uploadForm.url.startsWith('data:')
        ? Math.floor((uploadForm.url.length * 3) / 4)
        : 0

      const res = await fetch('/api/admin/media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: uploadForm.originalName.replace(/[^a-zA-Z0-9.-]/g, '-').toLowerCase(),
          originalName: uploadForm.originalName,
          mimeType,
          size: sizeEstimate,
          url: uploadForm.url,
          alt: uploadForm.alt || null,
          caption: uploadForm.caption || null,
          categoryId: uploadForm.categoryId || undefined,
          uploadedById: userId,
        }),
      })

      if (res.ok) {
        setSuccess(t('media.uploaded'))
        setShowUpload(false)
        setUploadForm({ originalName: '', url: '', alt: '', caption: '', categoryId: '' })
        if (fileInputRef.current) fileInputRef.current.value = ''
        await fetchMedia()
      } else {
        const data = await res.json()
        setError(data.error || t('media.failedUpload'))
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

    try {
      const response = await fetch('/api/admin/media', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: mediaId }),
      })

      if (response.ok) {
        setMedia(media.filter(m => m.id !== mediaId))
      }
    } catch (error) {
      console.error('Error deleting media:', error)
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
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
  }

  const filteredMedia = media.filter(item =>
    item.originalName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.filename.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="space-y-6">
      {/* Actions Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder={t('media.searchPlaceholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button onClick={() => setShowUpload(true)}>
          <Upload className="w-4 h-4 mr-2" />
          {t('media.uploadMedia')}
        </Button>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}
      {success && <p className="text-sm text-green-600">{success}</p>}

      {/* Upload Modal */}
      {showUpload && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg w-full max-w-lg">
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold">{t('media.modalTitle')}</h2>
              <button onClick={() => setShowUpload(false)} className="text-gray-500 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleUpload} className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('media.selectFile')}</label>
                <input
                  ref={fileInputRef}
                  type="file"
                  suppressHydrationWarning
                  accept="image/*,video/*,audio/*"
                  onChange={handleFileSelect}
                  className="w-full text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('media.fileName')}</label>
                <Input
                  required
                  value={uploadForm.originalName}
                  onChange={(e) => setUploadForm(prev => ({ ...prev, originalName: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('media.altText')}</label>
                <Input
                  value={uploadForm.alt}
                  onChange={(e) => setUploadForm(prev => ({ ...prev, alt: e.target.value }))}
                  placeholder={t('media.altPlaceholder')}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('media.caption')}</label>
                <Input
                  value={uploadForm.caption}
                  onChange={(e) => setUploadForm(prev => ({ ...prev, caption: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('media.category')}</label>
                <select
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
              {uploadForm.url && (
                <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden relative">
                  {uploadForm.url.startsWith('data:image') ? (
                    <Image
                      src={uploadForm.url}
                      alt={t('form.alt.preview')}
                      fill
                      sizes="(max-width: 768px) 100vw, 512px"
                      className="object-contain"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      {t('common.fileSelected')}
                    </div>
                  )}
                </div>
              )}
              <div className="flex justify-end gap-3 pt-2">
                <Button type="button" variant="outline" onClick={() => setShowUpload(false)}>
                  {t('media.cancel')}
                </Button>
                <Button type="submit" disabled={uploading}>
                  <Upload className="w-4 h-4 mr-2" />
                  {uploading ? t('common.uploading') : t('common.upload')}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Media Grid */}
      <Card>
        <CardHeader>
          <CardTitle>{t('media.title', { count: filteredMedia.length })}</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-gray-500">{t('common.loading')}</div>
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
                    {/* Preview */}
                    <div className="aspect-square bg-gray-100 flex items-center justify-center relative">
                      {isImage && item.url ? (
                        <Image
                          src={item.url}
                          alt={item.alt || item.originalName}
                          fill
                          sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 20vw"
                          className="object-cover"
                        />
                      ) : (
                        <FileIcon className="w-12 h-12 text-gray-400" />
                      )}
                    </div>

                    {/* Info */}
                    <div className="p-3">
                      <p className="text-sm font-medium text-gray-900 truncate mb-1">
                        {item.originalName}
                      </p>
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>{formatFileSize(item.size)}</span>
                      </div>
                      <p className="text-xs text-gray-400 mt-1">
                        {new Date(item.createdAt).toLocaleDateString(dateLocale, { timeZone: 'UTC' })}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(item.id)}
                        className="shadow-lg"
                      >
                        <Trash2 className="w-4 h-4" />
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