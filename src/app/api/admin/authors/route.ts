import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import { parsePagination, prismaErrorResponse, zodErrorResponse } from '@/lib/admin-api'
import { makeUniqueSlug, slugify } from '@/lib/slug'

const optionalEmail = z.union([z.string().trim().email(), z.literal('')]).optional().nullable()

const authorSchema = z.object({
  name: z.string().trim().min(1),
  slug: z.string().trim().optional().nullable(),
  avatar: z.union([z.string().trim().refine((value) => /^(https?:\/\/|\/|data:image\/)/i.test(value), 'Must be an image URL or path'), z.literal('')]).optional().nullable(),
  title: z.string().optional().nullable(),
  bio: z.string().optional().nullable(),
  email: optionalEmail,
  isActive: z.boolean().optional(),
})

// GET /api/admin/authors - List all authors
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const { limit, offset } = parsePagination(searchParams, 20)

    const [authors, total] = await Promise.all([
      prisma.author.findMany({
        include: {
          _count: { select: { articles: true } },
        },
        orderBy: { name: 'asc' },
        take: limit,
        skip: offset,
      }),
      prisma.author.count(),
    ])

    const mapped = authors.map(({ _count, ...author }) => ({
      ...author,
      articleCount: _count.articles,
    }))

    return NextResponse.json({ authors: mapped, total, limit, offset })
  } catch (error) {
    return prismaErrorResponse(error, 'fetch authors')
  }
}

// POST /api/admin/authors - Create author
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const data = authorSchema.parse(body)

    const requestedSlug = data.slug?.trim()
    const baseSlug = requestedSlug ? requestedSlug : slugify(data.name, 'author')
    const slug = await makeUniqueSlug(baseSlug, async (candidate) => {
      const existing = await prisma.author.findUnique({
        where: { slug: candidate },
        select: { id: true },
      })
      return Boolean(existing)
    })

    const author = await prisma.author.create({
      data: {
        name: data.name,
        slug,
        avatar: data.avatar || null,
        title: data.title?.trim() ?? '',
        bio: data.bio?.trim() ?? '',
        email: data.email?.trim() ?? '',
        isActive: data.isActive ?? true,
      },
    })

    return NextResponse.json(author, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) return zodErrorResponse(error)
    return prismaErrorResponse(error, 'create author')
  }
}

// PUT /api/admin/authors - Update author
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, ...updateData } = body

    if (!id) {
      return NextResponse.json({ error: 'Author ID is required', code: 'VALIDATION_ERROR' }, { status: 400 })
    }

    const authorUpdateSchema = z.object({
      name: z.string().trim().min(1).optional(),
      slug: z.string().trim().optional().nullable(),
      avatar: z.union([z.string().trim().refine((value) => /^(https?:\/\/|\/|data:image\/)/i.test(value), 'Must be an image URL or path'), z.literal('')]).optional().nullable(),
      title: z.string().optional().nullable(),
      bio: z.string().optional().nullable(),
      email: optionalEmail,
      isActive: z.boolean().optional(),
    })

    const data = authorUpdateSchema.parse(updateData)
    const existing = await prisma.author.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'Author not found', code: 'NOT_FOUND' }, { status: 404 })
    }

    const name = data.name ?? existing.name
    let slug = existing.slug
    const requestedSlug = data.slug?.trim()
    if (requestedSlug !== undefined) {
      if (requestedSlug && requestedSlug !== existing.slug) {
        slug = requestedSlug
      } else if (!requestedSlug) {
        const base = name ? slugify(name, 'author') : existing.slug
        let candidate = base
        let counter = 2
        while (true) {
          const conflict = await prisma.author.findUnique({ where: { slug: candidate }, select: { id: true } })
          if (!conflict || conflict.id === id) break
          candidate = `${base}-${counter}`
          counter += 1
        }
        slug = candidate
      }
    }

    const author = await prisma.author.update({
      where: { id },
      data: {
        ...(data.name !== undefined ? { name } : {}),
        slug,
        ...(data.avatar !== undefined ? { avatar: data.avatar || null } : {}),
        ...(data.title !== undefined ? { title: data.title?.trim() ?? '' } : {}),
        ...(data.bio !== undefined ? { bio: data.bio?.trim() ?? '' } : {}),
        ...(data.email !== undefined ? { email: data.email?.trim() ?? '' } : {}),
        ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
      },
    })

    return NextResponse.json(author)
  } catch (error) {
    if (error instanceof z.ZodError) return zodErrorResponse(error)
    return prismaErrorResponse(error, 'update author')
  }
}

// DELETE /api/admin/authors - Delete author
export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json()
    const { id } = body

    if (!id) {
      return NextResponse.json({ error: 'Author ID is required', code: 'VALIDATION_ERROR' }, { status: 400 })
    }

    await prisma.author.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    return prismaErrorResponse(error, 'delete author')
  }
}

