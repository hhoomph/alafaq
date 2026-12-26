'use client'

import { useState, useRef, useEffect } from 'react'
import { useLanguage } from '@/lib/i18n/language-context'
import { FlipbookIssue } from '@/types/flipbook'

interface IssueSelectorProps {
  issues: FlipbookIssue[]
  selectedIssue: FlipbookIssue | null
  onSelect: (issue: FlipbookIssue) => void
}

export default function IssueSelector({
  issues,
  selectedIssue,
  onSelect,
}: IssueSelectorProps) {
  const { t, language } = useLanguage()
  const dateLocale = language === 'fa' ? 'fa-IR' : 'ar-SA'
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [])

  const formatDate = (value: string) =>
    new Date(value).toLocaleDateString(dateLocale, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    })

  return (
    <div className="relative inline-block" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
      >
        {selectedIssue ? (
          <>
            <span>#{selectedIssue.issueNumber}</span>
            <span className="text-gray-500">{formatDate(selectedIssue.date)}</span>
          </>
        ) : (
          <span>{t('flipbook.selectIssue')}</span>
        )}
      </button>
      {open && (
        <div
          role="listbox"
          className="absolute top-full right-0 mt-2 w-64 bg-white border border-gray-300 rounded-lg shadow-lg z-50 max-h-60 overflow-y-auto"
        >
          {issues.map((issue) => (
            <button
              key={issue.id}
              role="option"
              aria-selected={selectedIssue?.id === issue.id}
              onClick={() => {
                onSelect(issue)
                setOpen(false)
              }}
              className={`w-full px-4 py-2 text-right text-sm text-gray-700 hover:bg-gray-100 border-b border-gray-100 last:border-0 ${
                selectedIssue?.id === issue.id ? 'bg-gray-50 font-medium' : ''
              }`}
            >
              #{issue.issueNumber} — {formatDate(issue.date)}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
