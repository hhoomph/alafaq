import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import { prismaErrorResponse, zodErrorResponse } from '@/lib/admin-api'
import { buildSummary, slugify } from '@/lib/slug'

type Params = { params: Promise<{ id: string }> }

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
  title: z.string().trim().min(1).optional(),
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

// GET /api/admin/articles/[id] - Get single article
export async function GET(_request: NextRequest, { params }: Params) {
  try {
    const { id } = await params
    const article = await prisma.article.findUnique({
      where: { id },
      include: {
        category: true,
        author: true,
        tags: { include: { tag: true } },
      },
    })

    if (!article) {
      return NextResponse.json({ error: 'Article not found', code: 'NOT_FOUND' }, { status: 404 })
    }

    return NextResponse.json(article)
  } catch (error) {
    return prismaErrorResponse(error, 'fetch article')
  }
}

// PUT /api/admin/articles/[id] - Update article
export async function PUT(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params
    const body = await request.json()
    const data = articleSchema.parse(body)

    const existing = await prisma.article.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'Article not found', code: 'NOT_FOUND' }, { status: 404 })
    }

    const title = data.title ?? existing.title
    const content = data.content !== undefined ? (data.content ?? '') : existing.content
    const summary =
      data.summary !== undefined
        ? (data.summary?.trim() || buildSummary(content, title))
        : existing.summary
    const excerpt =
      data.excerpt !== undefined
        ? (data.excerpt?.trim() || summary)
        : existing.excerpt
    const featuredImage =
      data.featuredImage !== undefined
        ? (data.featuredImage?.trim() || PLACEHOLDER_IMAGE)
        : existing.featuredImage

    let slug = existing.slug
    const requestedSlug = data.slug?.trim()
    if (requestedSlug !== undefined) {
      if (requestedSlug && requestedSlug !== existing.slug) {
        slug = requestedSlug
      } else if (!requestedSlug) {
        const base = title ? slugify(title, 'article') : existing.slug
        let candidate = base
        let counter = 2
        while (true) {
          const conflict = await prisma.article.findUnique({ where: { slug: candidate }, select: { id: true } })
          if (!conflict || conflict.id === id) break
          candidate = `${base}-${counter}`
          counter += 1
        }
        slug = candidate
      }
    }

    const categoryId = data.categoryId !== undefined ? (data.categoryId || existing.categoryId) : existing.categoryId
    const authorId = data.authorId !== undefined ? (data.authorId || existing.authorId) : existing.authorId

    const article = await prisma.$transaction(async (tx) => {
      if (data.tagIds !== undefined) {
        await tx.articleTag.deleteMany({ where: { articleId: id } })
      }

      return tx.article.update({
        where: { id },
        data: {
          title,
          slug,
          summary,
          content,
          excerpt,
          featuredImage,
          categoryId,
          authorId,
          ...(data.images !== undefined ? { images: data.images } : {}),
          ...(data.breakingNews !== undefined ? { breakingNews: data.breakingNews } : {}),
          ...(data.isPremium !== undefined ? { isPremium: data.isPremium } : {}),
          ...(data.isFeatured !== undefined ? { isFeatured: data.isFeatured } : {}),
          ...(data.seoTitle !== undefined ? { seoTitle: data.seoTitle } : {}),
          ...(data.seoDescription !== undefined ? { seoDescription: data.seoDescription } : {}),
          ...(data.videoUrl !== undefined ? { videoUrl: data.videoUrl?.trim() || null } : {}),
          ...(data.audioUrl !== undefined ? { audioUrl: data.audioUrl?.trim() || null } : {}),
          ...(data.publishedAt !== undefined
            ? { publishedAt: data.publishedAt ? new Date(data.publishedAt) : null }
            : {}),
          tags:
            data.tagIds !== undefined && data.tagIds.length > 0
              ? { create: data.tagIds.map((tagId) => ({ tag: { connect: { id: tagId } } })) }
              : undefined,
        },
        include: {
          category: true,
          author: true,
          tags: { include: { tag: true } },
        },
      })
    })

    return NextResponse.json(article)
  } catch (error) {
    if (error instanceof z.ZodError) return zodErrorResponse(error)
    return prismaErrorResponse(error, 'update article')
  }
}

// DELETE /api/admin/articles/[id] - Delete article
export async function DELETE(_request: NextRequest, { params }: Params) {
  try {
    const { id } = await params
    await prisma.article.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    return prismaErrorResponse(error, 'delete article')
  }
}

