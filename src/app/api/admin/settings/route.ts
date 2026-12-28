import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import type { SiteSettingValue } from '@/lib/db/queries'
import { prismaErrorResponse, zodErrorResponse } from '@/lib/admin-api'

type SettingsEntryMap = Record<string, { value: SiteSettingValue; type: string; description: string | null }>
type SettingType = 'STRING' | 'NUMBER' | 'BOOLEAN' | 'JSON'

// GET /api/admin/settings - Get all site settings
export async function GET() {
  try {
    const settings = await prisma.siteSetting.findMany({
      orderBy: { key: 'asc' },
    })

    const settingsMap = settings.reduce((acc, setting) => {
      let value: SiteSettingValue = setting.value
      if (setting.type === 'NUMBER') value = Number(value)
      else if (setting.type === 'BOOLEAN') value = value === 'true'
      else if (setting.type === 'JSON') {
        try {
          value = JSON.parse(setting.value) as SiteSettingValue
        } catch {
          value = setting.value
        }
      }
      acc[setting.key] = {
        value,
        type: setting.type,
        description: setting.description,
      }
      return acc
    }, {} as SettingsEntryMap)

    return NextResponse.json(settingsMap)
  } catch (error) {
    return prismaErrorResponse(error, 'fetch settings')
  }
}

const settingSchema = z.object({
  key: z.string().trim().min(1),
  value: z.unknown(),
  type: z.enum(['STRING', 'NUMBER', 'BOOLEAN', 'JSON']).optional(),
  description: z.string().nullable().optional(),
})

// PUT /api/admin/settings - Update site setting
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { key, value, type, description } = settingSchema.parse(body)

    let settingType: SettingType = type ?? 'STRING'
    if (!type) {
      if (typeof value === 'number') settingType = 'NUMBER'
      else if (typeof value === 'boolean') settingType = 'BOOLEAN'
      else if (value !== null && typeof value === 'object') settingType = 'JSON'
    }

    let stringValue: string
    if (settingType === 'JSON') {
      let parsed: unknown = value
      if (typeof value === 'string') {
        try {
          parsed = JSON.parse(value)
        } catch {
          return NextResponse.json(
            { error: 'Value is not valid JSON', code: 'INVALID_JSON' },
            { status: 400 }
          )
        }
      }
      stringValue = JSON.stringify(parsed)
    } else if (settingType === 'BOOLEAN') {
      if (typeof value === 'boolean') stringValue = String(value)
      else if (value === 'true' || value === 'false') stringValue = value
      else {
        return NextResponse.json(
          { error: 'Value must be true or false', code: 'INVALID_BOOLEAN' },
          { status: 400 }
        )
      }
    } else if (settingType === 'NUMBER') {
      const numeric = typeof value === 'number' ? value : Number(String(value ?? '').trim())
      if (String(value ?? '').trim() === '' || !Number.isFinite(numeric)) {
        return NextResponse.json(
          { error: 'Value must be a valid number', code: 'INVALID_NUMBER' },
          { status: 400 }
        )
      }
      stringValue = String(numeric)
    } else {
      stringValue = value === null || value === undefined ? '' : String(value)
    }

    const setting = await prisma.siteSetting.upsert({
      where: { key },
      update: {
        value: stringValue,
        type: settingType,
        ...(description !== undefined ? { description: description ?? null } : {}),
      },
      create: {
        key,
        value: stringValue,
        type: settingType,
        description: description ?? null,
      },
    })

    return NextResponse.json(setting)
  } catch (error) {
    if (error instanceof z.ZodError) return zodErrorResponse(error)
    return prismaErrorResponse(error, 'update setting')
  }
}

// DELETE /api/admin/settings - Delete site setting
export async function DELETE(request: NextRequest) {
  try {
    const keyFromQuery = request.nextUrl.searchParams.get('key')
    let key = keyFromQuery?.trim() || ''
    if (!key) {
      try {
        const body = await request.json()
        if (typeof body?.key === 'string') key = body.key.trim()
      } catch {
        // no JSON body provided
      }
    }
    if (!key) {
      return NextResponse.json({ error: 'Setting key is required', code: 'VALIDATION_ERROR' }, { status: 400 })
    }

    await prisma.siteSetting.delete({ where: { key } })
    return NextResponse.json({ success: true })
  } catch (error) {
    return prismaErrorResponse(error, 'delete setting')
  }
}
