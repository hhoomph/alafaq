import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { Prisma } from '@/generated/prisma/client'
import { z } from 'zod'
import { parsePagination, prismaErrorResponse, zodErrorResponse } from '@/lib/admin-api'
import { buildSummary, makeUniqueSlug, slugify } from '@/lib/slug'

const PLACEHOLDER_IMAGE = '/images/placeholder.jpg'

const mediaUrl = z
  .string()
  .trim()
  .refine(
    (value) => /^(https?:\/\/|\/|data:(image|video|audio)\/)/i.test(value),
    'Must be an http(s) URL, an absolute path, or a media data URL'
  )
const optionalUrl = z.union([mediaUrl, z.literal('')]).optional().nullable()

const articleSchema = z.object({
  title: z.string().trim().min(1),
  slug: z.string().trim().optional().nullable(),
  summary: z.string().optional().nullable(),
  content: z.string().optional().nullable(),
  excerpt: z.string().optional().nullable(),
  featuredImage: optionalUrl,
  images: z.array(mediaUrl).optional(),
  categoryId: z.union([z.string().min(1), z.literal('')]).optional().nullable(),
  authorId: z.union([z.string().min(1), z.literal('')]).optional().nullable(),
  breakingNews: z.boolean().optional(),
  isPremium: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  seoTitle: z.string().optional().nullable(),
  seoDescription: z.string().optional().nullable(),
  videoUrl: optionalUrl,
  audioUrl: optionalUrl,
  tagIds: z.array(z.string().min(1)).optional(),
  publishedAt: z.union([z.string().datetime(), z.literal('')]).optional().nullable(),
})

// GET /api/admin/articles - List all articles (including unpublished)
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const categoryId = searchParams.get('categoryId') || undefined
    const authorId = searchParams.get('authorId') || undefined
    const status = searchParams.get('status') || 'all'
    const { limit, offset } = parsePagination(searchParams, 20)

    const where: Prisma.ArticleWhereInput = {}
    if (categoryId) where.categoryId = categoryId
    if (authorId) where.authorId = authorId
    if (status === 'published') where.publishedAt = { not: null }
    else if (status === 'draft') where.publishedAt = null

    const [articles, total] = await Promise.all([
      prisma.article.findMany({
        where,
        include: {
          category: true,
          author: true,
          tags: { include: { tag: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset,
      }),
      prisma.article.count({ where }),
    ])

    return NextResponse.json({ articles, total, limit, offset })
  } catch (error) {
    return prismaErrorResponse(error, 'fetch articles')
  }
}

// POST /api/admin/articles - Create article
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const data = articleSchema.parse(body)

    const title = data.title
    const content = data.content ?? ''
    const summary = data.summary?.trim() || buildSummary(content, title)
    const excerpt = data.excerpt?.trim() || summary
    const featuredImage = data.featuredImage?.trim() || PLACEHOLDER_IMAGE

    const requestedSlug = data.slug?.trim()
    const baseSlug = requestedSlug || slugify(title, 'article')
    const slug = requestedSlug
      ? requestedSlug
      : await makeUniqueSlug(baseSlug, async (candidate) => {
          const existing = await prisma.article.findUnique({
            where: { slug: candidate },
            select: { id: true },
          })
          return Boolean(existing)
        })

    let categoryId = data.categoryId?.trim()
    if (!categoryId) {
      const fallbackCategory = await prisma.category.findFirst({
        where: { isActive: true },
        orderBy: { order: 'asc' },
        select: { id: true },
      })
      if (!fallbackCategory) {
        return NextResponse.json(
          { error: 'At least one category is required', code: 'NO_CATEGORY' },
          { status: 400 }
        )
      }
      categoryId = fallbackCategory.id
    }

    let authorId = data.authorId?.trim()
    if (!authorId) {
      const fallbackAuthor = await prisma.author.findFirst({
        where: { isActive: true },
        orderBy: { name: 'asc' },
        select: { id: true },
      })
      if (!fallbackAuthor) {
        return NextResponse.json(
          { error: 'At least one author is required', code: 'NO_AUTHOR' },
          { status: 400 }
        )
      }
      authorId = fallbackAuthor.id
    }

    const article = await prisma.article.create({
      data: {
        title,
        slug,
        summary,
        content,
        excerpt,
        featuredImage,
        images: data.images ?? (featuredImage !== PLACEHOLDER_IMAGE ? [featuredImage] : []),
        categoryId,
        authorId,
        breakingNews: data.breakingNews ?? false,
        isPremium: data.isPremium ?? false,
        isFeatured: data.isFeatured ?? false,
        seoTitle: data.seoTitle ?? null,
        seoDescription: data.seoDescription ?? null,
        videoUrl: data.videoUrl?.trim() || null,
        audioUrl: data.audioUrl?.trim() || null,
        publishedAt: data.publishedAt ? new Date(data.publishedAt) : null,
        tags: data.tagIds?.length
          ? { create: data.tagIds.map((tagId) => ({ tag: { connect: { id: tagId } } })) }
          : undefined,
      },
      include: {
        category: true,
        author: true,
        tags: { include: { tag: true } },
      },
    })

    return NextResponse.json(article, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) return zodErrorResponse(error)
    return prismaErrorResponse(error, 'create article')
  }
}

