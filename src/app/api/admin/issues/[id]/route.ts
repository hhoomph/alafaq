import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import { prismaErrorResponse, zodErrorResponse } from '@/lib/admin-api'

type Params = { params: Promise<{ id: string }> }

// GET /api/admin/issues/[id] - Get single issue
export async function GET(_request: NextRequest, { params }: Params) {
  try {
    const { id } = await params
    const issue = await prisma.issue.findUnique({
      where: { id },
    })
    if (!issue) {
      return NextResponse.json({ error: 'Issue not found', code: 'NOT_FOUND' }, { status: 404 })
    }
    return NextResponse.json(issue)
  } catch (error) {
    return prismaErrorResponse(error, 'fetch issue')
  }
}

const updateSchema = z
  .object({
    date: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format').optional(),
    issueNumber: z.number().int().positive().optional(),
    pdfUrl: z.string().min(1).optional(),
    coverImage: z.string().optional(),
    isPremium: z.boolean().optional(),
  })
  .partial()

// PUT /api/admin/issues/[id] - Update issue
export async function PUT(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params
    const body = await request.json()
    const data = updateSchema.parse(body)
    const updateData: { date?: string; issueNumber?: number; pdfUrl?: string; coverImage?: string; isPremium?: boolean } = {}
    if (data.date !== undefined) updateData.date = data.date
    if (data.issueNumber !== undefined) updateData.issueNumber = data.issueNumber
    if (data.pdfUrl !== undefined) updateData.pdfUrl = data.pdfUrl
    if (data.coverImage !== undefined) updateData.coverImage = data.coverImage
    if (data.isPremium !== undefined) updateData.isPremium = data.isPremium

    const issue = await prisma.issue.update({
      where: { id },
      data: updateData,
    })
    return NextResponse.json(issue)
  } catch (error) {
    if (error instanceof z.ZodError) return zodErrorResponse(error)
    return prismaErrorResponse(error, 'update issue')
  }
}

// DELETE /api/admin/issues/[id] - Delete issue
export async function DELETE(_request: NextRequest, { params }: Params) {
  try {
    const { id } = await params
    await prisma.issue.delete({
      where: { id },
    })
    return NextResponse.json({ success: true })
  } catch (error) {
    return prismaErrorResponse(error, 'delete issue')
  }
}
