import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import { prismaErrorResponse, zodErrorResponse } from '@/lib/admin-api'
import { slugify } from '@/lib/slug'

type Params = { params: Promise<{ id: string }> }

const schema = z.object({
  name: z.string().trim().min(1).optional(),
  slug: z.string().trim().optional().nullable(),
  description: z.string().optional().nullable(),
  color: z.string().trim().optional().nullable(),
  gradient: z.string().trim().optional().nullable(),
  image: z.union([z.string().trim().refine((value) => /^(https?:\/\/|\/|data:image\/)/i.test(value), 'Must be an image URL or path'), z.literal('')]).optional().nullable(),
  parentId: z.string().min(1).optional().nullable().or(z.literal('')),
  order: z.number().int().optional(),
  isActive: z.boolean().optional(),
})

// GET /api/admin/categories/[id] - Get single category
export async function GET(_request: NextRequest, { params }: Params) {
  try {
    const { id } = await params
    const category = await prisma.category.findUnique({
      where: { id },
      include: { _count: { select: { articles: true } } },
    })

    if (!category) {
      return NextResponse.json({ error: 'Category not found', code: 'NOT_FOUND' }, { status: 404 })
    }

    const { _count, ...rest } = category
    return NextResponse.json({ ...rest, articleCount: _count.articles })
  } catch (error) {
    return prismaErrorResponse(error, 'fetch category')
  }
}

// PUT /api/admin/categories/[id] - Update category
export async function PUT(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params
    const body = await request.json()
    const data = schema.parse(body)

    const existing = await prisma.category.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'Category not found', code: 'NOT_FOUND' }, { status: 404 })
    }

    const name = data.name ?? existing.name
    const requestedSlug = data.slug?.trim()
    let slug = existing.slug
    if (requestedSlug !== undefined) {
      if (requestedSlug && requestedSlug !== existing.slug) {
        slug = requestedSlug
      } else if (!requestedSlug) {
        const base = name ? slugify(name, 'category') : existing.slug
        let candidate = base
        let counter = 2
        while (true) {
          const conflict = await prisma.category.findUnique({ where: { slug: candidate }, select: { id: true } })
          if (!conflict || conflict.id === id) break
          candidate = `${base}-${counter}`
          counter += 1
        }
        slug = candidate
      }
    }

    const colorInput = data.color?.trim()
    const color = colorInput || existing.color
    const gradientInput = data.gradient?.trim()
    const gradient = gradientInput || existing.gradient

    const category = await prisma.category.update({
      where: { id },
      data: {
        ...(data.name !== undefined ? { name } : {}),
        slug,
        ...(data.description !== undefined ? { description: data.description?.trim() ?? '' } : {}),
        color,
        gradient,
        ...(data.image !== undefined ? { image: data.image || null } : {}),
        ...(data.parentId !== undefined ? { parentId: data.parentId || null } : {}),
        ...(data.order !== undefined ? { order: data.order } : {}),
        ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
      },
      include: { _count: { select: { articles: true } } },
    })

    const { _count, ...rest } = category
    return NextResponse.json({ ...rest, articleCount: _count.articles })
  } catch (error) {
    if (error instanceof z.ZodError) return zodErrorResponse(error)
    return prismaErrorResponse(error, 'update category')
  }
}

// DELETE /api/admin/categories/[id] - Delete category
export async function DELETE(_request: NextRequest, { params }: Params) {
  try {
    const { id } = await params
    const category = await prisma.category.findUnique({
      where: { id },
      select: {
        _count: { select: { articles: true, children: true, galleries: true, podcasts: true, media: true } },
      },
    })
    if (!category) {
      return NextResponse.json({ error: 'Category not found', code: 'NOT_FOUND' }, { status: 404 })
    }
    const counts = category._count
    if (counts.articles > 0 || counts.children > 0 || counts.galleries > 0 || counts.podcasts > 0 || counts.media > 0) {
      return NextResponse.json(
        { error: 'Category is still in use and cannot be deleted', code: 'CATEGORY_IN_USE' },
        { status: 409 }
      )
    }

    await prisma.category.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    return prismaErrorResponse(error, 'delete category')
  }
}

