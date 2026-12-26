'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import type { FlipbookIssue } from '@/types/flipbook'

export interface UseFlipbookResult {
  issues: FlipbookIssue[]
  issue: FlipbookIssue | null
  issuesLoading: boolean
  issueLoading: boolean
  isLoading: boolean
  error: string | null
  currentPage: number
  totalPages: number
  isFirstPage: boolean
  isLastPage: boolean
  selectIssue: (issue: FlipbookIssue) => void
  goToPage: (page: number) => void
  nextPage: () => void
  prevPage: () => void
}

interface IssuesResponse {
  issues?: FlipbookIssue[]
}

interface IssueResponse {
  issue?: FlipbookIssue | null
}

export function useFlipbook(issueId?: string): UseFlipbookResult {
  const [issues, setIssues] = useState<FlipbookIssue[]>([])
  const [selectedIssue, setSelectedIssue] = useState<FlipbookIssue | null>(null)
  const [issuesLoading, setIssuesLoading] = useState(true)
  const [issueLoading, setIssueLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const issuesLoadedRef = useRef(false)

  // Load the issue list once
  useEffect(() => {
    if (issuesLoadedRef.current) return
    issuesLoadedRef.current = true

    let cancelled = false
    async function loadIssues() {
      try {
        const res = await fetch('/api/issues', { cache: 'no-store' })
        if (!res.ok) throw new Error(`Failed to load issues: ${res.status}`)
        const data = (await res.json()) as IssuesResponse
        if (!cancelled) setIssues(data.issues ?? [])
      } catch (err) {
        console.error('Failed to load issues:', err)
        if (!cancelled) setError('flipbook.failedLoadIssues')
      } finally {
        if (!cancelled) setIssuesLoading(false)
      }
    }
    loadIssues()
    return () => {
      cancelled = true
    }
  }, [])

  // Load the target issue (explicit issueId, otherwise the first from the list)
  useEffect(() => {
    const targetId = issueId ?? issues[0]?.id
    if (!targetId) return

    let cancelled = false
    async function loadIssue() {
      setIssueLoading(true)
      try {
        const res = await fetch(`/api/issues/${targetId}`, { cache: 'no-store' })
        if (!res.ok) throw new Error(`Failed to load issue: ${res.status}`)
        const data = (await res.json()) as IssueResponse
        if (!cancelled) {
          setSelectedIssue(data.issue ?? null)
          setCurrentPage(1)
          setError(null)
        }
      } catch (err) {
        console.error('Failed to load issue:', err)
        if (!cancelled) setError('flipbook.failedLoadIssue')
      } finally {
        if (!cancelled) setIssueLoading(false)
      }
    }
    loadIssue()
    return () => {
      cancelled = true
    }
  }, [issueId, issues])

  const selectIssue = useCallback((issue: FlipbookIssue) => {
    setSelectedIssue(issue)
    setCurrentPage(1)
    setError(null)
  }, [])

  const totalPages = selectedIssue?.totalPages ?? 0

  const goToPage = useCallback(
    (page: number) => {
      setCurrentPage(() => Math.min(Math.max(page, 1), Math.max(totalPages, 1)))
    },
    [totalPages]
  )

  const nextPage = useCallback(() => {
    setCurrentPage((current) => (current < totalPages ? current + 1 : current))
  }, [totalPages])

  const prevPage = useCallback(() => {
    setCurrentPage((current) => (current > 1 ? current - 1 : current))
  }, [])

  return {
    issues,
    issue: selectedIssue,
    issuesLoading,
    issueLoading,
    isLoading: issuesLoading || issueLoading,
    error,
    currentPage,
    totalPages,
    isFirstPage: currentPage <= 1,
    isLastPage: totalPages > 0 && currentPage >= totalPages,
    selectIssue,
    goToPage,
    nextPage,
    prevPage,
  }
}
