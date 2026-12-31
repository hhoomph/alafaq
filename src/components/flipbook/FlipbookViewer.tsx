'use client'
import { createContext, Suspense, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import HTMLFlipBook from 'react-pageflip'
import { Document, Page as PdfPage, type DocumentProps } from 'react-pdf'
import IssueSelector from './IssueSelector'
import FlipbookControls from './FlipbookControls'
import FlipbookSkeleton from './FlipbookSkeleton'
import { useFlipbook } from '@/hooks/use-flipbook'
import { configurePdfWorker } from '@/lib/pdf-worker'
import { useLanguage } from '@/lib/i18n/language-context'
import type { FlipbookIssue } from '@/types/flipbook'
interface FlipbookViewerProps {
  issueId?: string
  initialIssues?: FlipbookIssue[]
  initialIssue?: FlipbookIssue | null
  onIssueChange?: (issue: FlipbookIssue) => void
}
interface ViewerInnerProps {
  issue: FlipbookIssue
  issues: FlipbookIssue[]
  onSelectIssue: (issue: FlipbookIssue) => void
  fullscreenRef: React.RefObject<HTMLDivElement | null>
}
// Update canvas contents without making react-pageflip rebuild its slides mid-turn.
const PageWindow = createContext<{
  currentPage: number
  width: number
  ready: () => void
  failed: (error: unknown) => void
} | null>(null)
function MagazinePage({ number }: { number: number }) {
  const settings = useContext(PageWindow)
  if (!settings) return null
  const { currentPage, width, ready, failed } = settings
  if (!width || Math.abs(number - currentPage) > 2) return null
  return (
    <>
      <PdfPage
        pageNumber={number}
        loading={null}
        onRenderSuccess={number === 1 ? ready : undefined}
        onLoadError={number === 1 ? failed : undefined}
        onRenderError={number === 1 ? failed : undefined}
        width={width}
        devicePixelRatio={Math.min(window.devicePixelRatio, 2)}
        renderTextLayer={false}
        renderAnnotationLayer={false}
        className="[&_canvas]:object-contain"
      />
      <div className="flipbook-page-number">{number}</div>
    </>
  )
}
function FlipbookViewerInner({
  issue,
  issues,
  onSelectIssue,
  fullscreenRef,
}: ViewerInnerProps) {
  const { t, language } = useLanguage()
  const flipRef = useRef<React.ComponentRef<typeof HTMLFlipBook> | null>(null)
  const areaRef = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const [pdf, setPdf] = useState<{ count: number; ratio: number } | null>(null)
  const numPages = pdf?.count ?? 0
  const slides = useMemo(() => Array.from({ length: numPages }, (_, i) => (
    <div key={i} data-page={i} className="flipbook-page shadow-md">
      <MagazinePage number={i + 1} />
    </div>
  )), [numPages])
  const [currentPage, setCurrentPage] = useState(1)
  const [isLoading, setIsLoading] = useState(true)
  const [reloadKey, setReloadKey] = useState(0)
  const documentKey = `${issue.id}:${issue.pdfUrl}:${reloadKey}`
  const [previousKey, setPreviousKey] = useState(documentKey)
  if (previousKey !== documentKey) {
    setPreviousKey(documentKey)
    setCurrentPage(1)
    setPdf(null)
    setIsLoading(true)
  }
  const onDocumentLoadError = (err: unknown) => {
    console.error('Failed to load PDF:', err)
    setPdf(null)
    setIsLoading(false)
  }
  const onDocumentLoadSuccess: NonNullable<DocumentProps['onLoadSuccess']> = async (doc) => {
    try {
      const page = await doc.getPage(1)
      const viewport = page.getViewport({ scale: 1 })
      if (doc.loadingTask.destroyed) return
      setPdf({ count: doc.numPages, ratio: viewport.width / viewport.height })
    } catch (error) {
      if (!doc.loadingTask.destroyed) onDocumentLoadError(error)
    }
  }
  useEffect(() => {
    const area = areaRef.current
    if (!area || !pdf) return
    const observer = new ResizeObserver(([{ contentRect }]) => {
      setWidth(Math.ceil(Math.min(contentRect.width, contentRect.height * pdf.ratio)))
      flipRef.current?.pageFlip()?.update()
    })
    observer.observe(area)
    // Portrait folds clone the sheet but cloneNode omits canvas pixels.
    // Copy once when a temporary sheet appears, not on every pointer move.
    const copies = new MutationObserver(records => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (!(node instanceof HTMLElement) || !node.matches('.flipbook-page')) continue
          const original = area.querySelector(`[data-page="${node.dataset.page}"]`)
          if (!original || original === node) continue
          const source = original.querySelector('canvas')
          if (source) node.querySelector('canvas')?.getContext('2d')?.drawImage(source, 0, 0)
        }
      }
    })
    copies.observe(area, { childList: true, subtree: true })
    return () => {
      copies.disconnect()
      observer.disconnect()
    }
  }, [pdf])
  const goToPage = useCallback(
    (page: number) => {
      const clamped = Math.min(Math.max(page, 1), Math.max(numPages, 1))
      const api = flipRef.current?.pageFlip()
      if (Math.abs(clamped - currentPage) === 1) api?.flip(clamped - 1)
      else api?.turnToPage(clamped - 1)
    },
    [currentPage, numPages],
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
  return (
    <div
      id="flipbook-viewer"
      ref={fullscreenRef}
      className="w-full max-w-6xl mx-auto bg-white shadow-lg rounded-lg sm:rounded-xl overflow-hidden flex flex-col h-[min(90dvh,960px)] min-h-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-primary/60 [&.is-pseudo-fullscreen]:fixed [&.is-pseudo-fullscreen]:inset-0 [&.is-pseudo-fullscreen]:z-[9999] [&.is-pseudo-fullscreen]:h-dvh [&.is-pseudo-fullscreen]:max-w-none"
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
        <div className="hidden min-w-0 flex-wrap items-center gap-2 sm:flex sm:text-sm">
          <span className="whitespace-nowrap rounded-md bg-brand-primary/10 px-2 py-1 font-semibold text-brand-primary">
            العدد {issue.issueNumber}
          </span>
          <span className="truncate rounded-md bg-brand-bg-light px-2 py-1 font-medium text-gray-600">
            {issue.date}
          </span>
        </div>
      </div>
      <div ref={areaRef} className="flipbook-page-area relative isolate min-h-0 flex-1 overflow-hidden bg-slate-100 touch-pan-y" tabIndex={-1} dir="ltr">
        {isLoading && <FlipbookSkeleton overlay label={`جاري تحميل العدد ${issue.issueNumber}…`} />}
        {!isLoading && !pdf && (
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
        )}
        <PageWindow.Provider value={{ currentPage, width, ready: () => setIsLoading(false), failed: onDocumentLoadError }}>
        <div className="relative z-0 h-full" aria-busy={isLoading}>
        <Suspense key={documentKey} fallback={null}>
        <Document
          file={issue.pdfUrl}
          onLoadSuccess={onDocumentLoadSuccess}
          onLoadError={onDocumentLoadError}
          loading={null}
          error={null}
        >
          {pdf && (
            <HTMLFlipBook
              className="flipbook-container"
              ref={flipRef}
              size="stretch"
              startPage={0}
              width={pdf.ratio * 1000}
              height={1000}
              style={{}}
              minWidth={2000}
              maxWidth={2000}
              minHeight={1}
              maxHeight={2000}
              drawShadow={true}
              flippingTime={600}
              usePortrait={true}
              startZIndex={100}
              autoSize={false}
              maxShadowOpacity={0.3}
              showCover={false}
              mobileScrollSupport={true}
              clickEventForward={false}
              // react-pageflip's useMouseEvents governs BOTH mouse and touch
              // interaction; leaving it false would kill swipe/tap flipping.
              useMouseEvents={true}
              swipeDistance={15}
              showPageCorners={true}
              // The engine's synthetic toolbar clicks ignore vertical letterboxing.
              disableFlipByClick={false}
              onFlip={onFlip}
            >
              {slides}
            </HTMLFlipBook>
          )}
        </Document>
        </Suspense>
        </div>
        </PageWindow.Provider>
      </div>
      <FlipbookControls
        currentPage={currentPage}
        totalPages={isLoading ? 0 : numPages}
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
  initialIssues,
  initialIssue = null,
  onIssueChange,
}: FlipbookViewerProps) {
  // Register the PDF.js worker once on mount so pages can be rendered client-side.
  useEffect(() => {
    configurePdfWorker()
  }, [])
  const { issues, issue, error, selectIssue } = useFlipbook(issueId, { initialIssues, initialIssue })
  const { t } = useLanguage()
  const currentIssue = initialIssues ? initialIssue : issue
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
    if (!error) return <FlipbookSkeleton label={t('flipbook.loading')} />
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] sm:h-96 px-4 text-gray-500 text-center" dir="rtl" lang="ar">
        <p className="text-red-500">{error}</p>
      </div>
    )
  }
  return (
    <FlipbookViewerInner
      issue={currentIssue}
      issues={initialIssues ?? (issues.length > 0 ? issues : [currentIssue])}
      onSelectIssue={handleSelectIssue}
      fullscreenRef={fullscreenRef}
    />
  )
}
