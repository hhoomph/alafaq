import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import { prismaErrorResponse, zodErrorResponse } from '@/lib/admin-api'
import { makeUniqueSlug, slugify } from '@/lib/slug'

const DEFAULT_COLOR = '#005C9C'

const categorySchema = z.object({
  name: z.string().trim().min(1),
  slug: z.string().trim().optional().nullable(),
  description: z.string().optional().nullable(),
  color: z.string().trim().optional().nullable(),
  gradient: z.string().trim().optional().nullable(),
  image: z.union([z.string().trim().refine((value) => /^(https?:\/\/|\/|data:image\/)/i.test(value), 'Must be an image URL or path'), z.literal('')]).optional().nullable(),
  parentId: z.string().min(1).optional().nullable().or(z.literal('')),
  order: z.number().int().optional(),
  isActive: z.boolean().optional(),
})

// GET /api/admin/categories - List all categories
export async function GET() {
  try {
    const [categories, total] = await Promise.all([
      prisma.category.findMany({
        include: {
          _count: { select: { articles: true } },
          parent: true,
          children: true,
        },
        orderBy: { order: 'asc' },
      }),
      prisma.category.count(),
    ])

    const mapped = categories.map(({ _count, ...category }) => ({
      ...category,
      articleCount: _count.articles,
    }))

    return NextResponse.json({ categories: mapped, total })
  } catch (error) {
    return prismaErrorResponse(error, 'fetch categories')
  }
}

// POST /api/admin/categories - Create category
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const data = categorySchema.parse(body)

    const requestedSlug = data.slug?.trim()
    const baseSlug = requestedSlug ? requestedSlug : slugify(data.name, 'category')
    const slug = await makeUniqueSlug(baseSlug, async (candidate) => {
      const existing = await prisma.category.findUnique({
        where: { slug: candidate },
        select: { id: true },
      })
      return Boolean(existing)
    })

    const color = data.color?.trim() || DEFAULT_COLOR
    const gradient = data.gradient?.trim() || `linear-gradient(to left bottom, ${color}, #4EA5F0)`

    const category = await prisma.category.create({
      data: {
        name: data.name,
        slug,
        description: data.description?.trim() ?? '',
        color,
        gradient,
        image: data.image || null,
        parentId: data.parentId || null,
        order: data.order ?? 0,
        isActive: data.isActive ?? true,
      },
    })

    return NextResponse.json(category, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) return zodErrorResponse(error)
    return prismaErrorResponse(error, 'create category')
  }
}


