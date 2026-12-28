import { prisma } from '@/lib/prisma'
import type { Article, Category, Author, BreakingNewsItem, GalleryItem } from '@/types/alafaq'
import type { FlipbookIssue } from '@/types/flipbook'

// ===================== TYPE MAPPERS =====================

interface PrismaCategory {
  id: string
  name: string
  slug: string
  description: string
  color: string
  gradient: string
  image?: string | null
  parentId?: string | null
  order?: number
  isActive?: boolean
  articleCount?: number
  _count?: { articles: number }
  createdAt?: string | Date
  updatedAt?: string | Date
}

interface PrismaAuthor {
  id: string
  name: string
  slug: string
  avatar?: string | null
  title: string
  bio: string
  email?: string
  articleCount?: number
  isActive?: boolean
  _count?: { articles: number }
  createdAt?: string | Date
  updatedAt?: string | Date
}

interface PrismaArticle {
  id: string
  title: string
  slug: string
  summary: string
  content: string
  excerpt: string
  featuredImage: string
  images?: string[]
  categoryId: string
  category: PrismaCategory
  authorId: string
  author: PrismaAuthor
  publishedAt?: string | Date | null
  updatedAt: string | Date
  breakingNews: boolean
  isPremium: boolean
  isFeatured: boolean
  views: number
  likes: number
  seoTitle?: string | null
  seoDescription?: string | null
  redirectUri?: string | null
  videoUrl?: string | null
  audioUrl?: string | null
  tags?: { tag: { id: string; name: string; slug: string } }[]
  createdAt: string | Date
}

interface PrismaBreakingNews {
  id: string
  title: string
  articleId?: string | null
  link?: string | null
  isActive: boolean
  createdAt: string | Date
}

interface PrismaIssue {
  id: string
  date: string
  issueNumber: number
  title?: string
  pdfUrl: string
  coverImage: string | null
  isPremium: boolean
  createdAt: string | Date
}

interface PrismaGallery {
  id: string
  title: string
  description: string
  coverImage: string
  publishedAt: string | Date
}

// ===================== MAPPING FUNCTIONS =====================

export function mapCategory(cat: PrismaCategory): Category {
  return {
    id: cat.id,
    name: cat.name,
    slug: cat.slug,
    description: cat.description,
    color: cat.color,
    gradient: cat.gradient,
    image: cat.image || null,
    parentId: cat.parentId || null,
    order: cat.order,
    isActive: cat.isActive,
    articleCount: cat.articleCount ?? cat._count?.articles ?? 0,
    _count: cat._count,
    createdAt: cat.createdAt ? new Date(cat.createdAt) : undefined,
    updatedAt: cat.updatedAt ? new Date(cat.updatedAt) : undefined,
  }
}

export function mapAuthor(auth: PrismaAuthor): Author {
  return {
    id: auth.id,
    name: auth.name,
    slug: auth.slug,
    avatar: auth.avatar || null,
    title: auth.title,
    bio: auth.bio,
    email: auth.email,
    articleCount: auth.articleCount ?? auth._count?.articles ?? 0,
    isActive: auth.isActive,
    _count: auth._count,
    createdAt: auth.createdAt ? new Date(auth.createdAt) : undefined,
    updatedAt: auth.updatedAt ? new Date(auth.updatedAt) : undefined,
  }
}

export function mapArticle(art: PrismaArticle): Article {
  return {
    id: art.id,
    title: art.title,
    slug: art.slug,
    summary: art.summary,
    content: art.content,
    excerpt: art.excerpt,
    featuredImage: art.featuredImage,
    images: art.images || [],
    categoryId: art.categoryId,
    category: mapCategory(art.category),
    authorId: art.authorId,
    author: mapAuthor(art.author),
    publishedAt: art.publishedAt ? new Date(art.publishedAt) : null,
    updatedAt: new Date(art.updatedAt),
    breakingNews: art.breakingNews,
    isPremium: art.isPremium,
    isFeatured: art.isFeatured,
    views: art.views,
    likes: art.likes,
    seoTitle: art.seoTitle || null,
    seoDescription: art.seoDescription || null,
    redirectUri: art.redirectUri || null,
    videoUrl: art.videoUrl || null,
    audioUrl: art.audioUrl || null,
    tags: (art.tags || []).map((t) => t.tag.name),
    createdAt: new Date(art.createdAt),
  }
}

export function mapBreakingNews(item: PrismaBreakingNews): BreakingNewsItem {
  return {
    id: item.id,
    title: item.title,
    articleId: item.articleId || undefined,
    link: item.link || undefined,
    isActive: item.isActive,
    createdAt: new Date(item.createdAt),
  }
}

const articleInclude = {
  category: true,
  author: true,
  tags: { include: { tag: true } },
} as const

const categoryInclude = {
  _count: { select: { articles: { where: { publishedAt: { not: null } } } } },
} as const

const authorInclude = {
  _count: { select: { articles: { where: { publishedAt: { not: null } } } } },
} as const

// ===================== PUBLIC DATA FUNCTIONS (DATABASE) =====================

export async function getFeaturedArticles(limit = 6): Promise<Article[]> {
  const articles = await prisma.article.findMany({
    where: { isFeatured: true, publishedAt: { not: null } },
    include: articleInclude,
    orderBy: { publishedAt: 'desc' },
    take: limit,
  })
  return articles.map(mapArticle)
}

export async function getRecentArticles(limit = 12): Promise<Article[]> {
  const articles = await prisma.article.findMany({
    where: { publishedAt: { not: null } },
    include: articleInclude,
    orderBy: { publishedAt: 'desc' },
    take: limit,
  })
  return articles.map(mapArticle)
}

export async function getPremiumArticles(limit = 12): Promise<Article[]> {
  const articles = await prisma.article.findMany({
    where: { isPremium: true, publishedAt: { not: null } },
    include: articleInclude,
    orderBy: { publishedAt: 'desc' },
    take: limit,
  })
  return articles.map(mapArticle)
}

export async function getBreakingNews(): Promise<BreakingNewsItem[]> {
  const items = await prisma.breakingNews.findMany({
    where: { isActive: true },
    orderBy: { createdAt: 'desc' },
    take: 8,
  })
  if (items.length > 0) {
    return items.map(mapBreakingNews)
  }

  // Fall back to articles flagged as breaking news from the admin panel.
  const flagged = await prisma.article.findMany({
    where: { breakingNews: true, publishedAt: { not: null } },
    orderBy: { publishedAt: 'desc' },
    take: 8,
    select: { id: true, title: true, slug: true, createdAt: true },
  })
  return flagged.map((article) => ({
    id: article.id,
    title: article.title,
    articleId: article.id,
    link: `/article/${encodeURIComponent(article.slug)}`,
    isActive: true,
    createdAt: new Date(article.createdAt),
  }))
}

export async function getMostReadArticles(limit = 5): Promise<Article[]> {
  const articles = await prisma.article.findMany({
    where: { publishedAt: { not: null } },
    include: articleInclude,
    orderBy: { views: 'desc' },
    take: limit,
  })
  return articles.map(mapArticle)
}

export async function getCategories(): Promise<Category[]> {
  const categories = await prisma.category.findMany({
    where: { isActive: true },
    include: categoryInclude,
    orderBy: [{ order: 'asc' }, { name: 'asc' }],
  })
  return categories.map(mapCategory)
}

export async function getAuthors(): Promise<Author[]> {
  const authors = await prisma.author.findMany({
    where: { isActive: true },
    include: authorInclude,
    orderBy: { name: 'asc' },
  })
  return authors.map(mapAuthor)
}

export async function getArticlesByCategory(categoryId: string, limit = 50): Promise<Article[]> {
  const articles = await prisma.article.findMany({
    where: { categoryId, publishedAt: { not: null } },
    include: articleInclude,
    orderBy: { publishedAt: 'desc' },
    take: limit,
  })
  return articles.map(mapArticle)
}

export async function getArticlesByAuthor(authorId: string, limit = 50): Promise<Article[]> {
  const articles = await prisma.article.findMany({
    where: { authorId, publishedAt: { not: null } },
    include: articleInclude,
    orderBy: { publishedAt: 'desc' },
    take: limit,
  })
  return articles.map(mapArticle)
}

function decodeRouteParam(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

export async function getArticle(idOrSlug: string): Promise<Article | undefined> {
  const decoded = decodeRouteParam(idOrSlug)
  const article = await prisma.article.findFirst({
    where: {
      OR: [
        { slug: idOrSlug },
        { slug: decoded },
        { id: idOrSlug },
        { id: decoded },
      ],
      publishedAt: { not: null },
    },
    include: articleInclude,
  })
  return article ? mapArticle(article) : undefined
}

export async function getCategory(idOrSlug: string): Promise<Category | undefined> {
  const decoded = decodeRouteParam(idOrSlug)
  const category = await prisma.category.findFirst({
    where: {
      OR: [
        { slug: idOrSlug },
        { slug: decoded },
        { id: idOrSlug },
        { id: decoded },
      ],
      isActive: true,
    },
    include: categoryInclude,
  })
  return category ? mapCategory(category) : undefined
}

export async function getAuthor(idOrSlug: string): Promise<Author | undefined> {
  const decoded = decodeRouteParam(idOrSlug)
  const author = await prisma.author.findFirst({
    where: {
      OR: [
        { slug: idOrSlug },
        { slug: decoded },
        { id: idOrSlug },
        { id: decoded },
      ],
      isActive: true,
    },
    include: authorInclude,
  })
  return author ? mapAuthor(author) : undefined
}

/**
 * Canonical author link: prefers slug, falls back to numeric id.
 * The /author/[slug] route segment resolves both forms via getAuthor.
 */
export function authorHref(author: Pick<Author, 'id' | 'slug'>): string {
  return `/author/${encodeURIComponent(String(author.slug || author.id))}`
}

export async function searchArticles(query: string): Promise<Article[]> {
  const term = query.trim()
  if (!term) return []
  const articles = await prisma.article.findMany({
    where: {
      publishedAt: { not: null },
      OR: [
        { title: { contains: term, mode: 'insensitive' } },
        { summary: { contains: term, mode: 'insensitive' } },
        { content: { contains: term, mode: 'insensitive' } },
        { category: { name: { contains: term, mode: 'insensitive' } } },
        { author: { name: { contains: term, mode: 'insensitive' } } },
      ],
    },
    include: articleInclude,
    orderBy: { publishedAt: 'desc' },
    take: 50,
  })
  return articles.map(mapArticle)
}

export async function getGalleries(limit = 50): Promise<GalleryItem[]> {
  const galleries = await prisma.gallery.findMany({
    include: { images: { orderBy: { order: 'asc' } } },
    orderBy: { publishedAt: 'desc' },
    take: limit,
  })
  return galleries.map((gallery: PrismaGallery) => ({
    id: gallery.id,
    title: gallery.title,
    image: gallery.coverImage,
    description: gallery.description,
    date: new Date(gallery.publishedAt).toISOString().slice(0, 10),
  }))
}

// ===================== FLIPBOOK ISSUES =====================

export function mapFlipbookIssue(issue: PrismaIssue): FlipbookIssue {
  return {
    id: issue.id,
    date: issue.date,
    issueNumber: issue.issueNumber,
    title: issue.title ?? issue.date,
    pdfUrl: issue.pdfUrl,
    coverImage: issue.coverImage ?? '',
    isPremium: issue.isPremium,
    pages: [],
    totalPages: 0,
    createdAt: new Date(issue.createdAt),
  }
}

export async function getFlipbookIssues(): Promise<FlipbookIssue[]> {
  const issues = await prisma.issue.findMany({
    orderBy: { date: 'desc' },
  })
  return issues.map(mapFlipbookIssue)
}

