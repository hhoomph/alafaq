import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import path from 'node:path'
import { uploadFile, STORAGE_TYPE, privateStorage, verifyUpload } from '@/lib/storage'
import { prismaErrorResponse, zodErrorResponse } from '@/lib/admin-api'
import { MAX_INLINE_PDF_BYTES } from '@/lib/admin-upload'

const MAX_PDF_BYTES = 50 * 1024 * 1024
const dateSchema = z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')

// GET /api/admin/issues - List all weekly issues (admin)
export async function GET() {
  try {
    const issues = await prisma.issue.findMany({
      orderBy: { issueNumber: 'desc' },
    })
    return NextResponse.json({ issues })
  } catch (error) {
    return prismaErrorResponse(error, 'fetch issues')
  }
}

const createSchema = z.object({
  date: dateSchema.optional(),
  issueNumber: z.number().int().positive().optional(),
  pdfUrl: z.string().min(1),
  coverImage: z.string().optional(),
  isPremium: z.boolean().optional(),
})

function todayDateString(): string {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return [now.getFullYear(), month, day].join('-')
}

async function resolveIssueNumber(value: number | undefined): Promise<number> {
  if (value && Number.isInteger(value) && value > 0) return value
  const latest = await prisma.issue.findFirst({
    orderBy: { issueNumber: 'desc' },
    select: { issueNumber: true },
  })
  return (latest?.issueNumber ?? 0) + 1
}

// POST /api/admin/issues - Create an issue.
// Accepts JSON, or multipart form data with optional PDF file upload.
export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get('content-type') ?? ''
    if (contentType.includes('application/json')) {
      const body = await request.json()
      const data = createSchema.parse(body)
      const issue = await prisma.issue.create({
        data: {
          date: data.date ?? todayDateString(),
          issueNumber: await resolveIssueNumber(data.issueNumber),
          pdfUrl: data.pdfUrl,
          coverImage: data.coverImage ?? '',
          isPremium: data.isPremium ?? false,
        },
      })
      return NextResponse.json(issue, { status: 201 })
    }

    // Multipart form (file upload path)
    const formData = await request.formData()
    const issueNumberRaw = String(formData.get('issueNumber') ?? '').trim()
    const parsedIssueNumber = issueNumberRaw === '' ? undefined : Number(issueNumberRaw)
    const dateRaw = String(formData.get('date') ?? '').trim()
    const isPremium = String(formData.get('isPremium') ?? 'false') === 'true'
    const file = formData.get('file')

    if (parsedIssueNumber !== undefined && (!Number.isInteger(parsedIssueNumber) || parsedIssueNumber <= 0)) {
      return NextResponse.json(
        { error: 'issueNumber must be a positive integer', code: 'VALIDATION_ERROR' },
        { status: 400 }
      )
    }
    let date: string
    if (dateRaw === '') {
      date = todayDateString()
    } else {
      const dateResult = dateSchema.safeParse(dateRaw)
      if (!dateResult.success) {
        return NextResponse.json(
          { error: 'Date must be in YYYY-MM-DD format', code: 'VALIDATION_ERROR' },
          { status: 400 }
        )
      }
      date = dateResult.data
    }
    const issueNumber = await resolveIssueNumber(parsedIssueNumber)

    let pdfUrl = privateStorage ? '' : String(formData.get('pdfUrl') ?? '').trim()
    if (privateStorage && !file) {
      const name = formData.get('uploadedName')
      if (!name) return NextResponse.json({ error: 'Direct PDF upload required' }, { status: 400 })
      pdfUrl = (await verifyUpload('pdf', name)).url
    }
    if (pdfUrl === '' && file) {
      if (!(file instanceof File) || file.type !== 'application/pdf') {
        return NextResponse.json(
          { error: 'Only PDF files are allowed', code: 'INVALID_FILE_TYPE' },
          { status: 400 }
        )
      }
      const maxBytes = privateStorage ? MAX_INLINE_PDF_BYTES : MAX_PDF_BYTES
      if (file.size <= 0 || file.size > maxBytes) {
        return NextResponse.json(
          { error: 'Invalid PDF upload size', code: 'INVALID_FILE_SIZE' },
          { status: 400 }
        )
      }

      const originalName = path.basename(file.name).replace(/[^a-zA-Z0-9.-]/g, '_') || `issue-${issueNumber}.pdf`
      const withPrefix = `issue-${issueNumber}-${originalName}`
      const filename = privateStorage
        ? `b2-${crypto.randomUUID()}.pdf`
        : withPrefix.toLowerCase().endsWith('.pdf') ? withPrefix : `${withPrefix}.pdf`
      const uploaded = await uploadFile(
        Buffer.from(await file.arrayBuffer()),
        `pdf/${filename}`,
        'application/pdf',
      )
      pdfUrl =
        STORAGE_TYPE === 's3'
          ? uploaded.url
          : `/api/pdf?file=${encodeURIComponent(filename)}`
    }
    if (!pdfUrl) {
      return NextResponse.json(
        { error: 'A PDF file or pdfUrl is required', code: 'PDF_REQUIRED' },
        { status: 400 }
      )
    }

    const issue = await prisma.issue.create({
      data: {
        date,
        issueNumber,
        pdfUrl,
        coverImage: String(formData.get('coverImage') ?? ''),
        isPremium,
      },
    })
    return NextResponse.json(issue, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) return zodErrorResponse(error)
    return prismaErrorResponse(error, 'create issue')
  }
}

