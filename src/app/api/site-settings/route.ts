import { NextResponse } from 'next/server'
import { getSiteSettings } from '@/lib/db/queries'

// GET /api/site-settings - Public site settings used by the public layout
export async function GET() {
  try {
    const settings = await getSiteSettings()
    return NextResponse.json(settings)
  } catch (error) {
    console.error('Error fetching site settings:', error)
    return NextResponse.json({ error: 'Failed to fetch site settings' }, { status: 500 })
  }
}
