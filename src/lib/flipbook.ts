import { Issue } from '@/generated/prisma/client'
import { prisma } from '@/lib/prisma'
import type { FlipbookIssue, FlipbookPage } from '@/types/flipbook'

export async function getFlipbookIssues(): Promise<FlipbookIssue[]> {
  const issues = await prisma.issue.findMany({
    orderBy: { date: 'desc' },
  })
  return issues.map((issue) => buildFlipbookIssue(issue))
}

export async function getFlipbookIssueById(id: string): Promise<FlipbookIssue | null> {
  const issue = await prisma.issue.findUnique({ where: { id } })
  if (!issue) return null
  return buildFlipbookIssue(issue)
}

export async function getLatestFlipbookIssue(): Promise<FlipbookIssue | null> {
  const issue = await prisma.issue.findFirst({
    orderBy: { date: 'desc' },
  })
  if (!issue) return null
  return buildFlipbookIssue(issue)
}

export async function getIssuePages(issueId: string): Promise<FlipbookPage[]> {
  const issue = await prisma.issue.findUnique({ where: { id: issueId } })
  if (!issue) return []
  return [
    {
      pageNumber: 1,
      imageUrl: issue.pdfUrl,
      thumbnailUrl: issue.coverImage,
    },
  ]
}

function buildFlipbookIssue(issue: Issue): FlipbookIssue {
  return {
    id: issue.id,
    date: issue.date,
    issueNumber: issue.issueNumber,
    title: issue.date,
    pdfUrl: issue.pdfUrl,
    coverImage: issue.coverImage,
    isPremium: issue.isPremium,
    pages: [],
    totalPages: 0,
    createdAt: issue.createdAt,
  }
}
