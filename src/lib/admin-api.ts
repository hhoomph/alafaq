import { NextResponse } from 'next/server'
import { Prisma } from '@/generated/prisma/client'
import { z } from 'zod'

export function zodErrorResponse(error: z.ZodError) {
  const message = error.issues
    .map((issue) => `${issue.path.join('.') || 'body'}: ${issue.message}`)
    .join('; ')
  return NextResponse.json(
    { error: message || 'Validation failed', code: 'VALIDATION_ERROR', details: error.issues },
    { status: 400 }
  )
}

export function prismaErrorResponse(error: unknown, context: string) {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      const target = Array.isArray(error.meta?.target)
        ? error.meta.target.join(',')
        : String(error.meta?.target ?? '')
      if (target.includes('email')) {
        return NextResponse.json(
          { error: 'A record with this email already exists', code: 'DUPLICATE_EMAIL' },
          { status: 409 }
        )
      }
      if (target.includes('issueNumber')) {
        return NextResponse.json(
          { error: 'An issue with this number already exists', code: 'DUPLICATE_ISSUE_NUMBER' },
          { status: 409 }
        )
      }
      if (target.includes('slug')) {
        return NextResponse.json(
          { error: 'A record with this slug already exists', code: 'DUPLICATE_SLUG' },
          { status: 409 }
        )
      }
      return NextResponse.json(
        { error: 'A record with these values already exists', code: 'DUPLICATE' },
        { status: 409 }
      )
    }
    if (error.code === 'P2025') {
      return NextResponse.json({ error: 'Record not found', code: 'NOT_FOUND' }, { status: 404 })
    }
    if (error.code === 'P2003' || error.code === 'P2014') {
      return NextResponse.json(
        { error: 'Record is still referenced by other data', code: 'IN_USE' },
        { status: 409 }
      )
    }
  }
  const message = error instanceof Error ? error.message : String(error)
  if (/violates RESTRICT setting|violates foreign key constraint|23503|23001/i.test(message)) {
    return NextResponse.json(
      { error: 'Record is still referenced by other data', code: 'IN_USE' },
      { status: 409 }
    )
  }
  console.error(`Error ${context}:`, error)
  return NextResponse.json(
    { error: `Failed to ${context}`, code: 'INTERNAL_ERROR' },
    { status: 500 }
  )
}

export function parsePagination(searchParams: URLSearchParams, defaultLimit = 20, maxLimit = 100) {
  const rawLimit = Number.parseInt(searchParams.get('limit') ?? '', 10)
  const rawOffset = Number.parseInt(searchParams.get('offset') ?? '', 10)
  const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(rawLimit, 1), maxLimit) : defaultLimit
  const offset = Number.isFinite(rawOffset) ? Math.max(rawOffset, 0) : 0
  return { limit, offset }
}
