'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import HTMLFlipBook from 'react-pageflip'
import { Document, Page as PdfPage } from 'react-pdf'
import IssueSelector from './IssueSelector'
import FlipbookControls from './FlipbookControls'
import { useFlipbook } from '@/hooks/use-flipbook'
import { configurePdfWorker } from '@/lib/pdf-worker'
import type { FlipbookIssue } from '@/types/flipbook'

interface FlipbookViewerProps {
  issueId?: string
  width?: number
  height?: number
}

interface ViewerInnerProps {
  issue: FlipbookIssue
  issues: FlipbookIssue[]
  onSelectIssue: (issue: FlipbookIssue) => void
  width: number
  height: number
}

function FlipbookViewerInner({
  issue,
  issues,
  onSelectIssue,
  width,
  height,
}: ViewerInnerProps) {
  const flipRef = useRef<React.ComponentRef<typeof HTMLFlipBook> | null>(null)
  const [numPages, setNumPages] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)

  const onDocumentLoadSuccess = useCallback(({ numPages: nextNumPages }: { numPages: number }) => {
    setNumPages(nextNumPages)
    setCurrentPage(1)
  }, [])

  const goToPage = useCallback((page: number) => {
    const clamped = Math.min(Math.max(page, 1), Math.max(numPages, 1))
    setCurrentPage(clamped)
    const api = (flipRef.current as unknown as { pageFlip?: () => { turnToPage: (p: number) => void } })?.pageFlip?.()
    api?.turnToPage(clamped - 1)
  }, [numPages])

  const nextPage = useCallback(() => {
    ;(flipRef.current as unknown as { pageFlip?: () => { flipNext: () => void } })?.pageFlip?.()?.flipNext()
  }, [])

  const prevPage = useCallback(() => {
    ;(flipRef.current as unknown as { pageFlip?: () => { flipPrev: () => void } })?.pageFlip?.()?.flipPrev()
  }, [])

  const onFlip = useCallback((e: { data: number }) => {
    setCurrentPage(e.data + 1)
  }, [])

  return (
    <div className="w-full max-w-6xl mx-auto bg-white shadow-lg rounded-lg overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 bg-gray-50 border-b">
        <IssueSelector
          issues={issues}
          selectedIssue={issue}
          onSelect={onSelectIssue}
        />
        <div className="text-sm font-medium text-gray-600">
          {issue.date} — العدد {issue.issueNumber}
        </div>
      </div>

      <div className="flex items-center justify-center min-h-[600px] bg-gray-100 p-4" dir="rtl">
        <Document
          file={issue.pdfUrl}
          onLoadSuccess={onDocumentLoadSuccess}
          onLoadError={(err) => {
            console.error('Failed to load PDF:', err)
          }}
          loading={<div className="text-sm text-gray-500">جاري تحميل العدد...</div>}
          error={<div className="text-sm text-red-500">تعذر تحميل ملف PDF</div>}
        >
          {numPages > 0 ? (
            <HTMLFlipBook
              className="flipbook-container"
              style={{}}
              startPage={0}
              size="fixed"
              width={width}
              height={height}
              minWidth={320}
              maxWidth={2000}
              minHeight={400}
              maxHeight={2000}
              drawShadow={true}
              flippingTime={600}
              usePortrait={true}
              startZIndex={100}
              autoSize={false}
              maxShadowOpacity={0.5}
              showCover={true}
              mobileScrollSupport={true}
              clickEventForward={false}
              useMouseEvents={true}
              swipeDistance={30}
              showPageCorners={true}
              disableFlipByClick={false}
              onFlip={onFlip}
              ref={flipRef}
            >
              {Array.from({ length: numPages }, (_, i) => (
                <div key={i + 1} className="flipbook-page bg-white">
                  <PdfPage
                    pageNumber={i + 1}
                    width={width - 40}
                    renderTextLayer={false}
                    renderAnnotationLayer={false}
                    className="object-contain max-w-full max-h-full"
                  />
                  <div className="flipbook-page-number">{i + 1}</div>
                </div>
              ))}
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
      />
    </div>
  )
}

export default function FlipbookViewer({
  issueId,
  width = 800,
  height = 1000,
}: FlipbookViewerProps) {
  useEffect(() => {
    configurePdfWorker()
  }, [])

  const { issues, issue, isLoading, error, selectIssue } = useFlipbook(issueId)

  if (isLoading || !issue) {
    return (
      <div className="flex flex-col items-center justify-center h-96 text-gray-500">
        {error ? (
          <p className="text-red-500">{error}</p>
        ) : (
          <div className="text-sm">انتظار...</div>
        )}
      </div>
    )
  }

  return (
    <FlipbookViewerInner
      key={issue.id}
      issue={issue}
      issues={issues}
      onSelectIssue={selectIssue}
      width={width}
      height={height}
    />
  )
}
