import { NextResponse } from 'next/server'
import { privateStorage, readFileStorage } from '@/lib/storage'
import { deliverPrivate } from '@/lib/private-delivery'
import path from 'node:path'

const MIME_BY_EXT: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
}

// Serves uploaded media files from S3 (production) or public/uploads (local dev).
export async function GET(request: Request) {
  const url = new URL(request.url)
  const fileParam = url.searchParams.get('file') ?? ''
  const safeFile = path.basename(fileParam)
  if (!safeFile) {
    return new NextResponse('Not found', { status: 404 })
  }
  try {
    if (privateStorage && safeFile.startsWith('b2-')) return await deliverPrivate(request, 'uploads', safeFile)
    const data = await readFileStorage(`uploads/${safeFile}`)
    const contentType =
      MIME_BY_EXT[path.extname(safeFile).toLowerCase()] ?? 'application/octet-stream'
    return new NextResponse(new Uint8Array(data), {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    })
  } catch {
    return new NextResponse('Not found', { status: 404 })
  }
}
