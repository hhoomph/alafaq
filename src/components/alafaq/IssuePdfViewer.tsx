'use client'

import { useEffect, useRef, useState } from 'react'
import { Document, Page as PdfPage } from 'react-pdf'
import { configurePdfWorker } from '@/lib/pdf-worker'

interface IssuePdfViewerProps {
  fileUrl: string
}

export default function IssuePdfViewer({ fileUrl }: IssuePdfViewerProps) {
  const [numPages, setNumPages] = useState<number>(0)
  const [pageWidth, setPageWidth] = useState<number>(680)
  const containerRef = useRef<HTMLDivElement>(null)

  // Configure pdf.js worker before the first <Document /> mounts
  useEffect(() => {
    configurePdfWorker()
  }, [])

  // Keep rendered PDF pages fitted to the viewer width
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const updateWidth = () => {
      const next = Math.min(Math.max(el.clientWidth - 24, 280), 900)
      setPageWidth(next)
    }
    updateWidth()
    window.addEventListener('resize', updateWidth)
    return () => window.removeEventListener('resize', updateWidth)
  }, [])

  return (
    <div
      ref={containerRef}
      className="w-full h-[70vh] min-h-[420px] md:h-[720px] overflow-y-auto overscroll-contain flex flex-col items-center bg-gray-50 px-2"
    >
      <Document
        file={fileUrl}
        onLoadSuccess={({ numPages: loadedPages }) => setNumPages(loadedPages)}
        loading={<div className="py-10 text-sm text-gray-500">جاري تحميل العدد...</div>}
        error={<div className="py-10 text-sm text-red-500">تعذر تحميل ملف PDF</div>}
      >
        {Array.from({ length: numPages }, (_, index) => (
          <PdfPage
            key={index + 1}
            pageNumber={index + 1}
            width={pageWidth}
            renderTextLayer={false}
            renderAnnotationLayer={false}
            className="mb-2 shadow max-w-full"
          />
        ))}
      </Document>
    </div>
  )
}
