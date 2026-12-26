import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor, act } from '@testing-library/react'
import { useFlipbook } from '@/hooks/use-flipbook'
import type { FlipbookIssue } from '@/types/flipbook'

const issues: FlipbookIssue[] = [
  {
    id: 'i2',
    date: '2026-12-23',
    issueNumber: 2,
    title: '2026-12-23',
    pdfUrl: '/pdf/2.pdf',
    coverImage: '/img/2.png',
    isPremium: false,
    pages: [],
    totalPages: 3,
    createdAt: new Date('2026-12-23T00:00:00Z'),
  },
  {
    id: 'i1',
    date: '2026-12-22',
    issueNumber: 1,
    title: '2026-12-22',
    pdfUrl: '/pdf/1.pdf',
    coverImage: '/img/1.png',
    isPremium: false,
    pages: [],
    totalPages: 2,
    createdAt: new Date('2026-12-22T00:00:00Z'),
  },
]

function mockFetch() {
  const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input)
    if (url === '/api/issues') {
      return { ok: true, json: async () => ({ issues }) } as Response
    }
    if (url === '/api/issues/i2') {
      return { ok: true, json: async () => ({ issue: issues[0] }) } as Response
    }
    if (url === '/api/issues/i1') {
      return { ok: true, json: async () => ({ issue: issues[1] }) } as Response
    }
    return { ok: false, status: 404, json: async () => ({}) } as Response
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

describe('useFlipbook', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('loads issues and selects first issue', async () => {
    mockFetch()
    const { result } = renderHook(() => useFlipbook())

    await waitFor(() => expect(result.current.isLoading).toBe(false))

    expect(result.current.issues).toHaveLength(2)
    expect(result.current.issue?.id).toBe('i2')
    expect(result.current.totalPages).toBe(3)
    expect(result.current.currentPage).toBe(1)
  })

  it('navigates pages within bounds', async () => {
    mockFetch()
    const { result } = renderHook(() => useFlipbook())
    await waitFor(() => expect(result.current.isLoading).toBe(false))

    act(() => result.current.nextPage())
    expect(result.current.currentPage).toBe(2)

    act(() => result.current.goToPage(99))
    expect(result.current.currentPage).toBe(3)

    act(() => result.current.nextPage())
    expect(result.current.currentPage).toBe(3)

    act(() => result.current.prevPage())
    expect(result.current.currentPage).toBe(2)

    act(() => result.current.goToPage(0))
    expect(result.current.currentPage).toBe(1)

    act(() => result.current.prevPage())
    expect(result.current.currentPage).toBe(1)
  })

  it('selectIssue resets page and error', async () => {
    mockFetch()
    const { result } = renderHook(() => useFlipbook())
    await waitFor(() => expect(result.current.isLoading).toBe(false))

    act(() => result.current.goToPage(3))
    expect(result.current.currentPage).toBe(3)

    act(() => result.current.selectIssue(issues[1]))
    expect(result.current.issue?.id).toBe('i1')
    expect(result.current.currentPage).toBe(1)
    expect(result.current.error).toBeNull()
  })

  it('sets error when issue load fails', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)
      if (url === '/api/issues') {
        return { ok: true, json: async () => ({ issues }) } as Response
      }
      return { ok: false, status: 500, json: async () => ({}) } as Response
    })
    vi.stubGlobal('fetch', fetchMock)

    const { result } = renderHook(() => useFlipbook())
    await waitFor(() => expect(result.current.isLoading).toBe(false))

    expect(result.current.error).toBe('flipbook.failedLoadIssue')
    expect(result.current.issue).toBeNull()
  })
})
