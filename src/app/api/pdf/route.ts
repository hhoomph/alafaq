import { NextResponse } from 'next/server'
import { privateStorage, readFileStorage } from '@/lib/storage'
import { deliverPrivate } from '@/lib/private-delivery'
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
    if (privateStorage && safeFile.startsWith('b2-')) return await deliverPrivate(request, 'pdf', safeFile)
    const data = await readFileStorage(`pdf/${safeFile}`)

    // Support HTTP range requests so pdf.js can progressively fetch the
    // parts of the document it needs instead of waiting for the whole file
    // (large issue PDFs render their first page much sooner on mobile).
    const total = data.length
    const rangeHeader = request.headers.get('range')
    if (rangeHeader) {
      const match = /bytes=(\d*)-(\d*)/.exec(rangeHeader)
      if (match) {
        const start = match[1] ? Number.parseInt(match[1], 10) : 0
        const end = match[2] ? Math.min(Number.parseInt(match[2], 10), total - 1) : total - 1
        if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= total) {
          return new NextResponse(null, {
            status: 416,
            headers: { 'Content-Range': `bytes */${total}` },
          })
        }
        const slice = data.subarray(start, end + 1)
        return new NextResponse(new Uint8Array(slice), {
          status: 206,
          headers: {
            'Content-Type': 'application/pdf',
            'Content-Length': String(slice.length),
            'Content-Range': `bytes ${start}-${end}/${total}`,
            'Accept-Ranges': 'bytes',
            'Cache-Control': 'public, max-age=31536000, immutable',
          },
        })
      }
    }

    return new NextResponse(new Uint8Array(data), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Length': String(total),
        'Accept-Ranges': 'bytes',
        // Issue PDFs are content-addressed by filename (new issues get new
        // files), so they are effectively immutable and can be cached for a
        // year instead of forcing a full re-download every hour.
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    })
  } catch {
    return new NextResponse('Not found', { status: 404 })
  }
}
