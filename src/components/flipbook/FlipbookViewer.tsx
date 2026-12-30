'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import HTMLFlipBook from 'react-pageflip'
import { Document, Page as PdfPage } from 'react-pdf'
import IssueSelector from './IssueSelector'
import FlipbookControls from './FlipbookControls'
import { useFlipbook } from '@/hooks/use-flipbook'
import { configurePdfWorker } from '@/lib/pdf-worker'
import { useLanguage } from '@/lib/i18n/language-context'
import type { FlipbookIssue } from '@/types/flipbook'

interface FlipbookViewerProps {
  issueId?: string
  width?: number
  height?: number
  initialIssue?: FlipbookIssue | null
  onIssueChange?: (issue: FlipbookIssue) => void
}

interface ViewerInnerProps {
  issue: FlipbookIssue
  issues: FlipbookIssue[]
  onSelectIssue: (issue: FlipbookIssue) => void
  width: number
  height: number
  fullscreenRef: React.RefObject<HTMLDivElement | null>
}

function FlipbookViewerInner({
  issue,
  issues,
  onSelectIssue,
  width,
  height,
  fullscreenRef,
}: ViewerInnerProps) {
  const { t, language } = useLanguage()
  const flipRef = useRef<React.ComponentRef<typeof HTMLFlipBook> | null>(null)
  const [numPages, setNumPages] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const [isLoading, setIsLoading] = useState(true)
  const [reloadKey, setReloadKey] = useState(0)
  const [visiblePages, setVisiblePages] = useState({ start: 1, end: 10 })
  const [loadingPhase, setLoadingPhase] = useState<'metadata' | 'parse' | 'render'>('metadata')
  // Track the last seen issue id so we can reset the flipbook state in
  // place when the selected issue changes (without unmounting the
  // component). This is React's recommended "adjust state during render"
  // pattern; it avoids the async effect timing that used to wipe the
  // pages after the PDF had already loaded.
  const [prevIssueId, setPrevIssueId] = useState(issue.id)

  if (prevIssueId !== issue.id) {
    setPrevIssueId(issue.id)
    setCurrentPage(1)
    setNumPages(0)
    setIsLoading(true)
    setVisiblePages({ start: 1, end: 10 })
    setLoadingPhase('metadata')
  }

  const onDocumentLoadSuccess = useCallback(
    ({ numPages: nextNumPages }: { numPages: number }) => {
      setNumPages(nextNumPages)
      setCurrentPage(1)
      setIsLoading(false)
      setLoadingPhase('metadata')
      setTimeout(() => {
        setLoadingPhase('render')
      }, 300)
    },
    [],
  )

  const onDocumentLoadError = useCallback(
    (err: unknown) => {
      console.error('Failed to load PDF:', err)
      setIsLoading(false)
    },
    [],
  )

  // Reset the flipbook to the first spread whenever a new document's pages become available.
  // Once the document's pages are rendered, make sure the flipbook is
  // showing the first spread (the first page), even if the flip
  // initialized on a later spread.
  useEffect(() => {
    if (numPages > 0 && currentPage === 1) {
      const api = (flipRef.current as unknown as {
        pageFlip?: () => { turnToPage: (pageIndex: number) => void }
      })?.pageFlip?.()
      api?.turnToPage(0)
    }
  }, [numPages, currentPage])

  // Lazy page rendering - track visible pages from flipbook viewport
  useEffect(() => {
    if (!flipRef.current || numPages <= 10) return

    const updateVisiblePages = () => {
      const viewport = (flipRef.current as unknown as {
        pageFlip?: () => { min: number; max: number }
      })?.pageFlip?.()
      if (viewport) {
        setVisiblePages({ start: viewport.min + 1, end: viewport.max + 1 })
      }
    }

    const api = (flipRef.current as unknown as {
      pageFlip?: () => { turnToPage: (pageIndex: number) => void; addEventListener: (event: string, handler: () => void) => void; removeEventListener: (event: string, handler: () => void) => void }
    })?.pageFlip?.()

    if (api) {
      api.addEventListener('page-flipped', updateVisiblePages)
      setTimeout(updateVisiblePages, 100)
    }

    return () => {
      if (api) {
        api.removeEventListener('page-flipped', updateVisiblePages)
      }
    }
  }, [numPages])
  const goToPage = useCallback(
    (page: number) => {
      const clamped = Math.min(Math.max(page, 1), Math.max(numPages, 1))
      setCurrentPage(clamped)
      const api = (flipRef.current as unknown as {
        pageFlip?: () => { turnToPage: (p: number) => void }
      })?.pageFlip?.()
      api?.turnToPage(clamped - 1)
    },
    [numPages],
  )

  const nextPage = useCallback(() => {
    ;(flipRef.current as unknown as {
      pageFlip?: () => { flipNext: () => void }
    })?.pageFlip?.()?.flipNext()
  }, [])

  const prevPage = useCallback(() => {
    ;(flipRef.current as unknown as {
      pageFlip?: () => { flipPrev: () => void }
    })?.pageFlip?.()?.flipPrev()
  }, [])

  const onFlip = useCallback((e: { data: number }) => {
    setCurrentPage(e.data + 1)
  }, [])

  const retry = useCallback(() => {
    setIsLoading(true)
    // Remount the Document so PDF.js re-attempts the load.
    setReloadKey((key) => key + 1)
  }, [])

  const isRtl = language === 'fa' || language === 'ar'

  // Prefetch adjacent pages for smoother swiping
  useEffect(() => {
    if (numPages <= 15 || isLoading || !issue.pdfUrl) return

    const pagesToPrefetch = [1, 2, 3]

    Promise.all(
      pagesToPrefetch.map(pageNum =>
        fetch(`${issue.pdfUrl}`)
          .then(res => res.blob())
          .catch(err => console.error(`Failed to prefetch page ${pageNum}:`, err))
      )
    )
  }, [numPages, issue.pdfUrl, isLoading])

  // Keyboard navigation: arrows/page keys move through pages, Home/End jump
  // to the first/last page. Inputs and focused controls keep their own keys.
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return
      const target = e.target as Element | null
      if (target?.closest?.('input, textarea, select, [contenteditable="true"]')) return

      const nextKey = isRtl ? 'ArrowLeft' : 'ArrowRight'
      const prevKey = isRtl ? 'ArrowRight' : 'ArrowLeft'

      if (e.key === nextKey || e.key === 'PageDown') {
        e.preventDefault()
        nextPage()
        return
      }
      if (e.key === prevKey || e.key === 'PageUp') {
        e.preventDefault()
        prevPage()
        return
      }
      if (e.key === 'Home') {
        e.preventDefault()
        goToPage(1)
        return
      }
      if (e.key === 'End') {
        e.preventDefault()
        goToPage(numPages)
        return
      }
      if (e.key === ' ' && !target?.closest?.('button, a')) {
        e.preventDefault()
        nextPage()
      }
    },
    [isRtl, nextPage, prevPage, goToPage, numPages],
  )

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 600
  const isTablet = typeof window !== 'undefined' && window.innerWidth < 1024

  const getRenderScale = useCallback(() => {
    if (isMobile) return 0.6
    if (isTablet) return 0.8
    return 1.0
  }, [isMobile, isTablet])

  const displayPageWidth = width * getRenderScale()

  const shouldRenderPage = (pageNum: number) => {
    if (numPages <= 10) return true
    return pageNum >= visiblePages.start && pageNum <= visiblePages.end
  }

  return (
    <div
      id="flipbook-viewer"
      ref={fullscreenRef}
      className="w-full max-w-6xl mx-auto bg-white shadow-lg rounded-lg sm:rounded-xl overflow-hidden flex flex-col h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-primary/60"
      dir={isRtl ? 'rtl' : 'ltr'}
      role="region"
      aria-label={t('flipbook.issueLabel', { title: issue.title, number: issue.issueNumber })}
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      <div className="relative z-30 flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-brand-border/70 bg-white px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-3">
        <IssueSelector
          issues={issues}
          selectedIssue={issue}
          onSelect={onSelectIssue}
        />
        <div className="flex min-w-0 flex-wrap items-center gap-2 text-xs sm:text-sm">
          <span className="whitespace-nowrap rounded-md bg-brand-primary/10 px-2 py-1 font-semibold text-brand-primary">
            العدد {issue.issueNumber}
          </span>
          <span className="truncate rounded-md bg-brand-bg-light px-2 py-1 font-medium text-gray-600">
            {issue.date}
          </span>
        </div>
      </div>

      <div className="flipbook-page-area relative flex-1 min-h-[55vh] sm:min-h-[480px] bg-neutral-100 overflow-hidden touch-pan-y" tabIndex={-1}>
        {(isLoading || loadingPhase === 'metadata') && (
          <div
            className="absolute inset-0 z-20 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center text-center p-6"
            role="status"
            aria-live="polite"
            aria-label={t('flipbook.loading')}
          >
            <svg
              className="w-10 h-10 animate-spin text-brand-primary"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" />
              <path
                d="M12 2a10 10 0 0110 10h-4a6 6 0 00-6-6V2"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>
            <p className="mt-3 text-sm font-medium text-gray-600">{t('flipbook.loading')}</p>
          </div>
        )}
        <Document
          key={reloadKey}
          file={issue.pdfUrl}
          onLoadSuccess={onDocumentLoadSuccess}
          onLoadError={onDocumentLoadError}
          loading={null}
          error={
            <div
              className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center p-6"
              role="alert"
            >
              <p className="text-sm font-medium text-red-500">{t('flipbook.failedLoadPDF')}</p>
              <button
                type="button"
                onClick={retry}
                className="mt-3 inline-flex min-h-11 items-center justify-center gap-2 px-4 text-sm font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600/50 focus-visible:ring-offset-2"
                aria-label={t('common.retry')}
              >
                {t('common.retry')}
              </button>
            </div>
          }
        >
          {numPages > 0 ? (
            // StPageFlip only switches to single-page portrait mode when the
            // container width is smaller than minWidth * 2, so a large minWidth
            // forces one page per slide at every viewport size.
            <HTMLFlipBook
              className="flipbook-container"
              ref={flipRef}
              size="stretch"
              startPage={0}
              width={displayPageWidth}
              height={height}
              style={{}}
              minWidth={2000}
              maxWidth={2000}
              minHeight={400}
              maxHeight={2000}
              drawShadow={true}
              flippingTime={600}
              usePortrait={true}
              startZIndex={100}
              autoSize={false}
              maxShadowOpacity={0.3}
              showCover={true}
              mobileScrollSupport={true}
              clickEventForward={false}
              useMouseEvents={false}
              swipeDistance={15}
              showPageCorners={true}
              disableFlipByClick={false}
              onFlip={onFlip}
            >
              {Array.from({ length: numPages }, (_, i) => {
                const pageNum = i + 1
                const isVisible = shouldRenderPage(pageNum)

                return (
                  <div
                    key={i + 1}
                    className={`flipbook-page bg-white ${!isVisible ? 'opacity-10 blur-sm' : 'animate-in fade-in duration-200'}`}
                  >
                    <PdfPage
                      pageNumber={pageNum}
                      width={isMobile ? width * 0.6 : width}
                      renderTextLayer={false}
                      renderAnnotationLayer={false}
                      className="mb-2 shadow max-w-full"
                    />
                    <div className="flipbook-page-number">{pageNum}</div>
                  </div>
                )
              })}
            </HTMLFlipBook>
          ) : null}
        </Document>
      </div>

      <FlipbookControls
        currentPage={currentPage}
        totalPages={numPages}
        onPrev={prevPage}
        onNext={nextPage}
        onPageChange={goToPage}
        fullscreenRef={fullscreenRef}
      />
    </div>
  )
}

export default function FlipbookViewer({
  issueId,
  width = 800,
  height = 1000,
  initialIssue = null,
  onIssueChange,
}: FlipbookViewerProps) {
  // Register the PDF.js worker once on mount so pages can be rendered client-side.
  useEffect(() => {
    configurePdfWorker()
  }, [])

  const { issues, issue, error, selectIssue } = useFlipbook(issueId)
  const { t } = useLanguage()
  const currentIssue = initialIssue ?? issue

  // Stable ref to the outermost viewer element so fullscreen targets the
  // whole viewer (not just the controls bar) and survives re-renders.
  const fullscreenRef = useRef<HTMLDivElement>(null)

  const handleSelectIssue = useCallback(
    (selected: FlipbookIssue) => {
      selectIssue(selected)
      onIssueChange?.(selected)
    },
    [selectIssue, onIssueChange],
  )

  if (!currentIssue) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] sm:h-96 px-4 text-gray-500 text-center" dir="rtl" lang="ar">
        {error ? (
          <p className="text-red-500">{error}</p>
        ) : (
          <div className="text-sm">{t('flipbook.loading')}</div>
        )}
      </div>
    )
  }

  return (
    <FlipbookViewerInner
      issue={currentIssue}
      issues={issues.length > 0 ? issues : [currentIssue]}
      onSelectIssue={handleSelectIssue}
      width={width}
      height={height}
      fullscreenRef={fullscreenRef}
    />
  )
}
