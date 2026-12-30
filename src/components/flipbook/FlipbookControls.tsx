'use client'

import { ArrowLeft, ArrowRight, Maximize, Minimize } from 'lucide-react'
import { useEffect, useId, useState } from 'react'
import { useLanguage } from '@/lib/i18n/language-context'

interface FlipbookControlsProps {
  currentPage: number
  totalPages: number
  onPrev: () => void
  onNext: () => void
  onPageChange: (page: number) => void
  fullscreenRef: React.RefObject<HTMLDivElement | null>
}

const buttonBase =
  'inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-xl text-sm font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4FCFFF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#081a2b] disabled:cursor-not-allowed disabled:opacity-35'

export default function FlipbookControls({
  currentPage,
  totalPages,
  onPrev,
  onNext,
  onPageChange,
  fullscreenRef,
}: FlipbookControlsProps) {
  const { t, language } = useLanguage()
  const pageInputId = useId()
  const sliderId = useId()

  const isRtl = language === 'fa' || language === 'ar'
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false)
  const [isPseudoFullscreen, setIsPseudoFullscreen] = useState(false)
  const [pageInput, setPageInput] = useState(String(currentPage))
  const [syncedPage, setSyncedPage] = useState(currentPage)

  if (syncedPage !== currentPage) {
    setSyncedPage(currentPage)
    setPageInput(String(currentPage))
  }

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsNativeFullscreen(Boolean(document.fullscreenElement))
    }
    document.addEventListener('fullscreenchange', onFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange)
  }, [])

  useEffect(() => {
    const element = fullscreenRef.current
    if (!element) return

    element.classList.toggle('is-pseudo-fullscreen', isPseudoFullscreen)

    if (!isPseudoFullscreen) {
      return () => element.classList.remove('is-pseudo-fullscreen')
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsPseudoFullscreen(false)
    }
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
      element.classList.remove('is-pseudo-fullscreen')
    }
  }, [isPseudoFullscreen, fullscreenRef])

  const isFullscreen = isNativeFullscreen || isPseudoFullscreen

  const toggleFullscreen = async () => {
    if (document.fullscreenElement) {
      await document.exitFullscreen()
      return
    }
    if (isPseudoFullscreen) {
      setIsPseudoFullscreen(false)
      return
    }
    const element = fullscreenRef.current
    if (!element) return
    if (typeof element.requestFullscreen === 'function') {
      try {
        await element.requestFullscreen()
        return
      } catch (error) {
        console.error('Failed to enter fullscreen:', error)
      }
    }
    setIsPseudoFullscreen(true)
  }

  const commitPage = () => {
    if (totalPages <= 0) {
      setPageInput(String(currentPage))
      return
    }
    const parsed = parseInt(pageInput, 10)
    if (Number.isNaN(parsed)) {
      setPageInput(String(currentPage))
      return
    }
    const clamped = Math.min(Math.max(parsed, 1), totalPages)
    setPageInput(String(clamped))
    if (clamped !== currentPage) onPageChange(clamped)
  }

  const PrevIcon = isRtl ? ArrowRight : ArrowLeft
  const NextIcon = isRtl ? ArrowLeft : ArrowRight
  const fullscreenLabel = isFullscreen ? t('flipbook.exitFullscreen') : t('flipbook.fullscreen')
  const safePage = Math.max(1, Math.min(currentPage, Math.max(totalPages, 1)))
  const progress =
    totalPages > 1 ? Math.min(100, Math.max(0, ((safePage - 1) / (totalPages - 1)) * 100)) : 0

  return (
    <div
      className="flipbook-controls relative z-20 flex shrink-0 flex-wrap items-center gap-2 border-t border-white/10 bg-[#081a2b] px-3 py-3 sm:gap-3 sm:px-5 sm:py-3.5"
      dir={isRtl ? 'rtl' : 'ltr'}
      role="toolbar"
      aria-label={t('flipbook.controls')}
    >
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onPrev}
          disabled={currentPage <= 1}
          aria-label={t('flipbook.previous')}
          title={t('flipbook.previous')}
          className={`${buttonBase} bg-gradient-to-l from-[#005C9C] to-[#0176c3] px-3 text-white shadow-[0_8px_20px_-10px_rgba(0,163,218,0.9)] hover:brightness-110 active:scale-[0.98] sm:px-4`}
        >
          <PrevIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className={isRtl ? 'inline' : 'hidden whitespace-nowrap sm:inline'}>{t('flipbook.previous')}</span>
        </button>
        <button
          type="button"
          onClick={onNext}
          disabled={currentPage >= totalPages}
          aria-label={t('flipbook.next')}
          title={t('flipbook.next')}
          className={`${buttonBase} bg-gradient-to-l from-[#005C9C] to-[#0176c3] px-3 text-white shadow-[0_8px_20px_-10px_rgba(0,163,218,0.9)] hover:brightness-110 active:scale-[0.98] sm:px-4`}
        >
          <span className={isRtl ? 'inline' : 'hidden whitespace-nowrap sm:inline'}>{t('flipbook.next')}</span>
          <NextIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
        </button>
      </div>

      <div className="order-3 flex w-full min-w-0 items-center gap-2 sm:order-none sm:w-auto sm:flex-1 sm:gap-3">
        <label htmlFor={sliderId} className="sr-only">
          {t('flipbook.pageSlider')}
        </label>
        <input
          id={sliderId}
          type="range"
          min={1}
          max={Math.max(totalPages, 1)}
          step={1}
          value={safePage}
          disabled={totalPages <= 1}
          dir="ltr"
          aria-label={t('flipbook.pageSlider')}
          aria-valuetext={`${t('flipbook.page')} ${safePage} ${t('flipbook.of')} ${totalPages}`}
          onChange={(event) => onPageChange(Number(event.target.value))}
          className="flipbook-slider hidden min-w-0 flex-1 sm:block"
          style={{ '--flipbook-progress': `${progress}%` } as React.CSSProperties}
        />

        <div className="flex shrink-0 items-center gap-1.5 text-sm font-semibold text-white/75">
          <label htmlFor={pageInputId} className="sr-only">
            {t('flipbook.goToPage')}
          </label>
          <span aria-hidden="true" className="hidden md:inline text-white/50">
            {t('flipbook.page')}
          </span>
          <input
            id={pageInputId}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete="off"
            value={pageInput}
            disabled={totalPages <= 0}
            aria-label={t('flipbook.goToPage')}
            onChange={(event) =>
              setPageInput(event.target.value.replace(/[^\d]/g, '').slice(0, 5))
            }
            onFocus={(event) => event.currentTarget.select()}
            onBlur={commitPage}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                event.currentTarget.blur()
              } else if (event.key === 'Escape') {
                event.preventDefault()
                setPageInput(String(currentPage))
              }
            }}
            className="h-11 w-14 rounded-xl border border-white/15 bg-white/10 text-center text-sm font-bold text-white shadow-inner transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4FCFFF] disabled:opacity-40"
            suppressHydrationWarning
          />
          <span aria-hidden="true" className="tabular-nums text-white/60">
            / {totalPages > 0 ? totalPages : '—'}
          </span>
        </div>
      </div>

      <div className="ms-auto flex items-center gap-2 sm:ms-0">
        <button
          type="button"
          onClick={toggleFullscreen}
          title={fullscreenLabel}
          aria-label={fullscreenLabel}
          aria-pressed={isFullscreen}
          className={`${buttonBase} border shadow-sm ${
            isFullscreen
              ? 'border-[#4FCFFF]/60 bg-[#4FCFFF]/15 text-[#4FCFFF] hover:bg-[#4FCFFF]/25'
              : 'border-white/15 bg-white/5 text-white hover:bg-white/10'
          }`}
        >
          {isFullscreen ? (
            <Minimize className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Maximize className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      <span className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {`${t('flipbook.page')} ${currentPage} ${t('flipbook.of')} ${totalPages}`}
      </span>
    </div>
  )
}
