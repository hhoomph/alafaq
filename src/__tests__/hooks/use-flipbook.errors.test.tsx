import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { useFlipbook } from '@/hooks/use-flipbook'

describe('useFlipbook errors', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('sets error when issues list load fails', async () => {
    const fetchMock = vi.fn(async () => ({ ok: false, status: 500, json: async () => ({}) }) as Response)
    vi.stubGlobal('fetch', fetchMock)

    const { result } = renderHook(() => useFlipbook())
    await waitFor(() => expect(result.current.issuesLoading).toBe(false))

    expect(result.current.error).toBe('flipbook.failedLoadIssues')
    expect(result.current.issues).toEqual([])
  })

  it('handles empty issues list without loading an issue', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)
      if (url === '/api/issues') {
        return { ok: true, json: async () => ({ issues: [] }) } as Response
      }
      return { ok: false, status: 404, json: async () => ({}) } as Response
    })
    vi.stubGlobal('fetch', fetchMock)

    const { result } = renderHook(() => useFlipbook())
    await waitFor(() => expect(result.current.issuesLoading).toBe(false))

    expect(result.current.issue).toBeNull()
    expect(result.current.isLoading).toBe(false)
  })
})
