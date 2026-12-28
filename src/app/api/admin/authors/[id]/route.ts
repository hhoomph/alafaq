import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import { prismaErrorResponse, zodErrorResponse } from '@/lib/admin-api'
import { slugify } from '@/lib/slug'

type Params = { params: Promise<{ id: string }> }

const schema = z.object({
  name: z.string().trim().min(1).optional(),
  slug: z.string().trim().optional().nullable(),
  avatar: z.union([z.string().trim().refine((value) => /^(https?:\/\/|\/|data:image\/)/i.test(value), 'Must be an image URL or path'), z.literal('')]).optional().nullable(),
  title: z.string().optional().nullable(),
  bio: z.string().optional().nullable(),
  email: z.union([z.string().trim().email(), z.literal('')]).optional().nullable(),
  isActive: z.boolean().optional(),
})

// GET /api/admin/authors/[id] - Get single author
export async function GET(_request: NextRequest, { params }: Params) {
  try {
    const { id } = await params
    const author = await prisma.author.findUnique({
      where: { id },
      include: { _count: { select: { articles: true } } },
    })

    if (!author) {
      return NextResponse.json({ error: 'Author not found', code: 'NOT_FOUND' }, { status: 404 })
    }

    const { _count, ...rest } = author
    return NextResponse.json({ ...rest, articleCount: _count.articles })
  } catch (error) {
    return prismaErrorResponse(error, 'fetch author')
  }
}

// PUT /api/admin/authors/[id] - Update author
export async function PUT(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params
    const body = await request.json()
    const data = schema.parse(body)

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
      include: { _count: { select: { articles: true } } },
    })

    const { _count, ...rest } = author
    return NextResponse.json({ ...rest, articleCount: _count.articles })
  } catch (error) {
    if (error instanceof z.ZodError) return zodErrorResponse(error)
    return prismaErrorResponse(error, 'update author')
  }
}

// DELETE /api/admin/authors/[id] - Delete author
export async function DELETE(_request: NextRequest, { params }: Params) {
  try {
    const { id } = await params
    await prisma.author.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    return prismaErrorResponse(error, 'delete author')
  }
}

