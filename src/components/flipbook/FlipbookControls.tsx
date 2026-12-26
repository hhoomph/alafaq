'use client'

import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useLanguage } from '@/lib/i18n/language-context'

interface FlipbookControlsProps {
  currentPage: number
  totalPages: number
  onPrev: () => void
  onNext: () => void
  onPageChange: (page: number) => void
}

export default function FlipbookControls({
  currentPage,
  totalPages,
  onPrev,
  onNext,
  onPageChange,
}: FlipbookControlsProps) {
  const { t, language } = useLanguage()

  const isRtl = language === 'fa' || language === 'ar'

  return (
    <div className="flex items-center justify-between px-6 py-4 bg-gray-50 border-t" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="flex items-center gap-4">
        <button
          onClick={onPrev}
          disabled={currentPage <= 1}
          className="px-4 py-2 rounded-lg bg-gray-200 text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t('flipbook.previous')}</span>
        </button>
        <button
          onClick={onNext}
          disabled={currentPage >= totalPages}
          className="px-4 py-2 rounded-lg bg-gray-200 text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          <span>{t('flipbook.next')}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
        <span>{currentPage}</span>
        <span>/</span>
        <span>{totalPages}</span>
      </div>

      <div className="flex items-center gap-2">
        <input
          type="number"
          min={1}
          max={totalPages}
          value={currentPage}
          onChange={(e) => {
            const val = parseInt(e.target.value, 10)
            if (!isNaN(val) && val >= 1 && val <= totalPages) {
              onPageChange(val)
            }
          }}
          className="w-12 text-center text-sm border border-gray-300 rounded px-1"
          suppressHydrationWarning
        />
      </div>
    </div>
  )
}
