import { NextRequest, NextResponse } from 'next/server'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { prisma } from '@/lib/prisma'
import { Prisma } from '@/generated/prisma/client'
import { z } from 'zod'
import { auth } from '@/lib/better-auth'
import {
  uploadFile,
  deleteFile,
  STORAGE_TYPE,
  privateStorage,
  verifyUpload,
} from '@/lib/storage'
import { parsePagination, prismaErrorResponse, zodErrorResponse } from '@/lib/admin-api'

const MAX_MEDIA_BYTES = 50 * 1024 * 1024

async function resolveUploaderId(request: NextRequest): Promise<string | null> {
  const headerId = request.headers.get('x-user-id')
  if (headerId) return headerId
  try {
    const session = await auth.api.getSession({ headers: request.headers })
    return session?.user?.id ?? null
  } catch {
    return null
  }
}

const mediaSchema = z.object({
  filename: z.string().trim().min(1),
  originalName: z.string().trim().min(1),
  mimeType: z.string().min(1),
  size: z.number().int().nonnegative(),
  url: z
    .string()
    .min(1)
    .refine(
      (value) => /^https?:\/\//i.test(value) || /^\/api\/uploads(\/|\?|$)/i.test(value) || /^data:(image|video|audio)\//i.test(value),
      'URL must start with http(s):// or be a media data URL'
    ),
  thumbnailUrl: z.string().url().nullable().optional(),
  alt: z.string().nullable().optional(),
  caption: z.string().nullable().optional(),
  categoryId: z.string().min(1).nullable().optional(),
})

function extensionForMime(mimeType: string): string {
  const map: Record<string, string> = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
    'image/gif': '.gif',
    'image/svg+xml': '.svg',
    'video/mp4': '.mp4',
    'video/webm': '.webm',
    'audio/mpeg': '.mp3',
    'audio/wav': '.wav',
    'audio/ogg': '.ogg',
  }
  return map[mimeType] ?? ''
}

// GET /api/admin/media - List all media
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const categoryId = searchParams.get('categoryId') || undefined
    const mimeType = searchParams.get('mimeType') || undefined
    const { limit, offset } = parsePagination(searchParams, 50)

    const where: Prisma.MediaWhereInput = {}
    if (categoryId) where.categoryId = categoryId
    if (mimeType) where.mimeType = { contains: mimeType }

    const [media, total] = await Promise.all([
      prisma.media.findMany({
        where,
        include: {
          category: true,
          uploader: { select: { id: true, name: true, email: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset,
      }),
      prisma.media.count({ where }),
    ])

    return NextResponse.json({ media, total, limit, offset })
  } catch (error) {
    return prismaErrorResponse(error, 'fetch media')
  }
}

async function createMediaRecord(
  uploadedById: string,
  data: z.infer<typeof mediaSchema>
) {
  return prisma.media.create({
    data: {
      filename: data.filename,
      originalName: data.originalName,
      mimeType: data.mimeType,
      size: data.size,
      url: data.url,
      thumbnailUrl: data.thumbnailUrl ?? null,
      alt: data.alt ?? null,
      caption: data.caption ?? null,
      categoryId: data.categoryId || null,
      uploadedById,
    },
    include: {
      category: true,
      uploader: { select: { id: true, name: true, email: true } },
    },
  })
}

// POST /api/admin/media - Upload media.
// Accepts multipart/form-data with a `file` field (preferred for large files)
// or JSON with an external/data URL.
export async function POST(request: NextRequest) {
  try {
    const uploadedById = await resolveUploaderId(request)
    if (!uploadedById) {
      return NextResponse.json({ error: 'Unauthorized', code: 'UNAUTHORIZED' }, { status: 401 })
    }

    const contentType = request.headers.get('content-type') ?? ''

    if (contentType.includes('multipart/form-data')) {
      let formData: FormData
      try {
        formData = await request.formData()
      } catch {
        return NextResponse.json(
          { error: 'Could not read the uploaded file body', code: 'INVALID_BODY' },
          { status: 400 }
        )
      }

      if (privateStorage) {
        const name = formData.get('uploadedName')
        if (!name) return NextResponse.json({ error: 'Direct media upload required' }, { status: 400 })
        const uploaded = await verifyUpload('uploads', name)
        const data = mediaSchema.parse({
          filename: uploaded.name,
          originalName: String(formData.get('originalName') || uploaded.name),
          mimeType: uploaded.type, size: uploaded.size, url: uploaded.url,
          alt: formData.get('alt'), caption: formData.get('caption'),
          categoryId: formData.get('categoryId') || null,
        })
        return NextResponse.json(await createMediaRecord(uploadedById, data), { status: 201 })
      }
      const file = formData.get('file')
      if (!(file instanceof File)) {
        return NextResponse.json(
          { error: 'A file is required', code: 'VALIDATION_ERROR' },
          { status: 400 }
        )
      }
      if (!/^(image|video|audio)\//.test(file.type)) {
        return NextResponse.json(
          { error: 'Unsupported file type', code: 'INVALID_MEDIA_TYPE' },
          { status: 400 }
        )
      }
      if (file.size <= 0 || file.size > MAX_MEDIA_BYTES) {
        return NextResponse.json(
          { error: 'File is empty or larger than 50MB', code: 'INVALID_FILE_SIZE' },
          { status: 400 }
        )
      }

      const originalName = String(formData.get('originalName') ?? '').trim() || file.name
      const safeBase = path
        .basename(originalName)
        .replace(/[^a-zA-Z0-9._-]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^[-.]+/, '') || `upload${extensionForMime(file.type)}`
      const hasExtension = /\.[a-zA-Z0-9]+$/.test(safeBase)
      const storedName = `${Date.now()}-${randomUUID().slice(0, 8)}-${hasExtension ? safeBase : `${safeBase}${extensionForMime(file.type)}`}`

      const uploadBuffer = Buffer.from(await file.arrayBuffer())
      const uploaded = await uploadFile(
        uploadBuffer,
        `uploads/${storedName}`,
        file.type,
      )
      const url =
        STORAGE_TYPE === 's3' ? uploaded.url : `/api/uploads?file=${encodeURIComponent(storedName)}`
      const categoryIdRaw = String(formData.get('categoryId') ?? '').trim()
      const data = mediaSchema.parse({
        filename: storedName,
        originalName,
        mimeType: file.type,
        size: file.size,
        url,
        alt: String(formData.get('alt') ?? '').trim() || null,
        caption: String(formData.get('caption') ?? '').trim() || null,
        categoryId: categoryIdRaw || null,
      })

      try {
        const media = await createMediaRecord(uploadedById, data)
        return NextResponse.json(media, { status: 201 })
      } catch (dbError) {
        await deleteFile(`uploads/${storedName}`).catch(() => undefined)
        throw dbError
      }
    }

    let body: unknown
    try {
      body = await request.json()
    } catch {
      return NextResponse.json(
        { error: 'Request body is not valid JSON', code: 'INVALID_BODY' },
        { status: 400 }
      )
    }

    const data = mediaSchema.parse(body)
    const media = await createMediaRecord(uploadedById, data)
    return NextResponse.json(media, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) return zodErrorResponse(error)
    return prismaErrorResponse(error, 'create media')
  }
}

// DELETE /api/admin/media - Delete media
export async function DELETE(request: NextRequest) {
  try {
    let body: { id?: string }
    try {
      body = await request.json()
    } catch {
      return NextResponse.json(
        { error: 'Request body is not valid JSON', code: 'INVALID_BODY' },
        { status: 400 }
      )
    }
    const { id } = body

    if (!id) {
      return NextResponse.json({ error: 'Media ID is required', code: 'VALIDATION_ERROR' }, { status: 400 })
    }

    await prisma.media.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    return prismaErrorResponse(error, 'delete media')
  }
}

