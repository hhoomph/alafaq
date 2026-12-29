import { NextResponse } from 'next/server'
import { readFileStorage } from '@/lib/storage'
import path from 'node:path'

export async function GET(request: Request) {
  const url = new URL(request.url)
  const fileParam = url.searchParams.get('file') ?? 'AlAfaQ.No.177.pdf'
  // Prevent path traversal
  const safeFile = path.basename(fileParam)
  if (!safeFile) {
    return new NextResponse('Not found', { status: 404 })
  }
  try {
    const data = await readFileStorage(`pdf/${safeFile}`)
    return new NextResponse(new Uint8Array(data), {
      headers: {
        'Content-Type': 'application/pdf',
        'Cache-Control': 'public, max-age=3600',
      },
    })
  } catch {
    return new NextResponse('Not found', { status: 404 })
  }
}
