import { NextResponse } from 'next/server'
import { readFile } from 'node:fs/promises'
import path from 'node:path'

export async function GET() {
  const filePath = path.join(process.cwd(), 'public', 'pdf', 'pdf.worker.min.mjs')
  try {
    const data = await readFile(filePath)
    return new NextResponse(new Uint8Array(data), {
      headers: {
        'Content-Type': 'application/javascript',
        // Immutable bundled asset: the worker only changes with a new deploy,
        // so a year-long cache is safe and avoids re-downloading ~1MB on
        // every mobile visit.
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    })
  } catch {
    return new NextResponse('Not found', { status: 404 })
  }
}
