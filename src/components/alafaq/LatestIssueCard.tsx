'use client'
import dynamic from 'next/dynamic'
import { useEffect, useMemo, useRef, useState } from 'react'
import { FlipbookIssue } from '@/types/flipbook'
import { LanguageProvider } from '@/lib/i18n/language-context'
// Reuses the existing FlipbookViewer (react-pageflip + react-pdf) so the weekly
// magazine displays as a page-flip book. Imported dynamically with ssr: false
// because react-pdf touches browser globals (same pattern as FlipbookSection).
const FlipbookViewer = dynamic(() => import('@/components/flipbook/FlipbookViewer'), {
  ssr: false,
  loading: () => (
    <div className="py-10 text-sm text-gray-500 text-center">جاري تحميل العدد...</div>
  ),
})
interface LatestIssueCardProps {
  issues: FlipbookIssue[]
}
export function LatestIssueCard({ issues }: LatestIssueCardProps) {
  const sorted = useMemo(
    () => [...issues].sort((a, b) => a.issueNumber - b.issueNumber),
    [issues],
  )
  const [selectedIndex, setSelectedIndex] = useState<number>(
    sorted.length > 0 ? sorted.length - 1 : 0,
  )
  const [pageWidth, setPageWidth] = useState<number>(760)
  const viewerRef = useRef<HTMLDivElement>(null)
  // Fit the flipbook width to the viewer container and react to viewport resizes.
  // Fit the flipbook width to the viewer container
  useEffect(() => {
    const el = viewerRef.current
    if (!el) return
    const updateWidth = () => {
      const next = Math.min(Math.max(el.clientWidth - 24, 260), 560)
      setPageWidth(next)
    }
    updateWidth()
    window.addEventListener('resize', updateWidth)
    return () => window.removeEventListener('resize', updateWidth)
  }, [])
  const selected = sorted[selectedIndex]
  if (!selected) {
    return null
  }
  const viewerHeight = Math.min(Math.max(pageWidth * 1.34, 420), 760)
  const goPrev = () => setSelectedIndex((current) => Math.max(0, current - 1))
  const goNext = () =>
    setSelectedIndex((current) => Math.min(sorted.length - 1, current + 1))
  const jumpTo = (index: number) => setSelectedIndex(index)
  return (
    <section
      className="bg-brand-bg-light border border-brand-border rounded-xl p-2 md:p-4 mb-4 shadow-sm"
      dir="rtl"
      lang="ar"
    >
      <div className="flex flex-col md:flex-row md:items-center gap-4 mb-2">
        <div className="flex-1">
          <h3 className="text-lg font-bold text-brand-text mb-1">
            آخر عدد منشور من مجلة «الآفاق» الأسبوعية
          </h3>
          <p className="text-sm text-gray-600">
            العدد {selected.issueNumber} · {selected.date}
          </p>
          <p className="text-sm text-gray-500">العنوان: {selected.title}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={goPrev}
            disabled={selectedIndex === 0}
            className="px-3 py-1.5 text-sm font-medium border border-brand-border rounded-md hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/50 cursor-pointer"
          >
            العدد السابق
          </button>
          <button
            type="button"
            onClick={goNext}
            disabled={selectedIndex === sorted.length - 1}
            className="px-3 py-1.5 text-sm font-medium border border-brand-border rounded-md hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/50 cursor-pointer"
          >
            العدد التالي
          </button>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 mb-2">
        {sorted.map((issue, index) => (
          <button
            key={issue.id}
            type="button"
            onClick={() => jumpTo(index)}
            aria-pressed={index === selectedIndex}
            className={`min-w-10 px-3 py-1.5 text-sm font-medium rounded-md border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/50 cursor-pointer ${
              index === selectedIndex
                ? 'bg-brand-primary text-white border-brand-primary'
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
            }`}
          >
            {issue.issueNumber}
          </button>
        ))}
      </div>
      <div ref={viewerRef} className="bg-white rounded-lg border border-brand-border overflow-y-auto max-h-[85vh]" style={{ minHeight: viewerHeight, height: viewerHeight }}>
        {/* The public magazine is Arabic-only; pin the flipbook subtree. */}
        <LanguageProvider pinned="ar">
          <FlipbookViewer
            issueId={selected.id}
            width={pageWidth}
            height={viewerHeight}
            onIssueChange={(iss) => setSelectedIndex(sorted.findIndex((i) => i.id === iss.id))}
          />
        </LanguageProvider>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <a
          href={selected.pdfUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-brand-primary hover:underline border border-brand-primary/30 rounded-md hover:bg-brand-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/50"
        >
          عرض ملف PDF كاملاً في تب جديدة
        </a>
        {selected.isPremium && (
          <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium bg-amber-100 text-amber-800 rounded-md border border-amber-200">
            مميّز
          </span>
        )}
      </div>
    </section>
  )
}