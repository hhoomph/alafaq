import { describe, it, expect, vi, beforeEach } from 'vitest'

const { issueFindMany, issueFindUnique, issueFindFirst } = vi.hoisted(() => ({
  issueFindMany: vi.fn(),
  issueFindUnique: vi.fn(),
  issueFindFirst: vi.fn(),
}))

vi.mock('@/lib/prisma', () => ({
  prisma: {
    issue: {
      findMany: issueFindMany,
      findUnique: issueFindUnique,
      findFirst: issueFindFirst,
    },
  },
}))

import {
  getFlipbookIssues,
  getFlipbookIssueById,
  getLatestFlipbookIssue,
  getIssuePages,
} from '@/lib/flipbook'

const sampleIssue = {
  id: 'issue-1',
  date: '2026-12-23',
  issueNumber: 18642,
  pdfUrl: '/pdf/sample-issue.pdf',
  coverImage: '/images/cover.png',
  isPremium: false,
  createdAt: new Date('2026-12-23T00:00:00Z'),
}

describe('flipbook lib', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('maps issues from prisma', async () => {
    issueFindMany.mockResolvedValue([sampleIssue])

    const result = await getFlipbookIssues()

    expect(issueFindMany).toHaveBeenCalledWith({ orderBy: { date: 'desc' } })
    expect(result).toEqual([
      {
        id: 'issue-1',
        date: '2026-12-23',
        issueNumber: 18642,
        title: '2026-12-23',
        pdfUrl: '/pdf/sample-issue.pdf',
        coverImage: '/images/cover.png',
        isPremium: false,
        pages: [],
        totalPages: 0,
        createdAt: sampleIssue.createdAt,
      },
    ])
  })

  it('returns null when issue not found by id', async () => {
    issueFindUnique.mockResolvedValue(null)

    const result = await getFlipbookIssueById('missing')

    expect(result).toBeNull()
  })

  it('returns mapped issue by id', async () => {
    issueFindUnique.mockResolvedValue(sampleIssue)

    const result = await getFlipbookIssueById('issue-1')

    expect(issueFindUnique).toHaveBeenCalledWith({ where: { id: 'issue-1' } })
    expect(result?.id).toBe('issue-1')
    expect(result?.pdfUrl).toBe('/pdf/sample-issue.pdf')
  })

  it('returns latest issue', async () => {
    issueFindFirst.mockResolvedValue(sampleIssue)

    const result = await getLatestFlipbookIssue()

    expect(issueFindFirst).toHaveBeenCalledWith({ orderBy: { date: 'desc' } })
    expect(result?.issueNumber).toBe(18642)
  })

  it('returns empty pages for missing issue', async () => {
    issueFindUnique.mockResolvedValue(null)

    const result = await getIssuePages('missing')

    expect(result).toEqual([])
  })

  it('returns fallback page for existing issue', async () => {
    issueFindUnique.mockResolvedValue(sampleIssue)

    const result = await getIssuePages('issue-1')

    expect(result).toEqual([
      {
        pageNumber: 1,
        imageUrl: '/pdf/sample-issue.pdf',
        thumbnailUrl: '/images/cover.png',
      },
    ])
  })
})
