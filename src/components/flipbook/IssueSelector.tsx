'use client'

import { useId } from 'react'
import { ChevronDown } from 'lucide-react'
import { useLanguage } from '@/lib/i18n/language-context'
import type { FlipbookIssue } from '@/types/flipbook'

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
  const selectId = useId()

  if (issues.length === 0) return null

  const dateLocale = language === 'fa' ? 'fa-IR' : 'ar-KW'

  const formatDate = (value: string) => {
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return value
    return date.toLocaleDateString(dateLocale, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    })
  }

  return (
    <div className="relative w-full sm:w-auto">
      <label htmlFor={selectId} className="sr-only">
        {t('flipbook.selectIssue')}
      </label>
      <select
        id={selectId}
        value={selectedIssue?.id ?? issues[0]?.id ?? ''}
        onChange={(event) => {
          const nextIssue = issues.find((issue) => issue.id === event.target.value)
          if (nextIssue) onSelect(nextIssue)
        }}
        className="h-11 w-full min-w-[11rem] cursor-pointer appearance-none rounded-xl border border-brand-border bg-white ps-3 pe-9 text-sm font-semibold text-brand-text shadow-sm transition-colors hover:border-brand-primary/40 hover:bg-brand-bg-light/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60 focus-visible:ring-offset-2 sm:w-auto"
      >
        {issues.map((issue) => (
          <option key={issue.id} value={issue.id}>
            {t('flipbook.issueOption', {
              number: issue.issueNumber,
              date: formatDate(issue.date),
            })}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute end-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500"
        aria-hidden="true"
      />
    </div>
  )
}
