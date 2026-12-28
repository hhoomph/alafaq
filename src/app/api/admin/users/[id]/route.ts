import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import { auth } from '@/lib/better-auth'
import { prismaErrorResponse, zodErrorResponse } from '@/lib/admin-api'

type Params = { params: Promise<{ id: string }> }

const safeUserSelect = {
  id: true,
  email: true,
  name: true,
  phone: true,
  avatar: true,
  role: true,
  emailVerified: true,
  createdAt: true,
  updatedAt: true,
  _count: { select: { comments: true, mediaUploads: true } },
  subscription: true,
  preferences: true,
} as const

async function resolveCaller(request: NextRequest) {
  const id = request.headers.get('x-user-id')
  if (id) return { id, role: request.headers.get('x-user-role') }
  try {
    const session = await auth.api.getSession({ headers: request.headers })
    if (!session?.user?.id) return null
    const dbUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true },
    })
    return { id: session.user.id, role: dbUser?.role ?? null }
  } catch {
    return null
  }
}

// GET /api/admin/users/[id] - Get single user
export async function GET(_request: NextRequest, { params }: Params) {
  try {
    const { id } = await params
    const user = await prisma.user.findUnique({
      where: { id },
      select: safeUserSelect,
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found', code: 'NOT_FOUND' }, { status: 404 })
    }

    return NextResponse.json(user)
  } catch (error) {
    return prismaErrorResponse(error, 'fetch user')
  }
}

// PUT /api/admin/users/[id] - Update user
export async function PUT(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params
    const body = await request.json()

    const schema = z.object({
      name: z.string().trim().min(1),
      email: z.string().trim().email(),
      phone: z.string().optional().nullable(),
      avatar: z.string().url().optional().nullable(),
      role: z.enum(['READER', 'EDITOR', 'ADMIN', 'SUPERADMIN']).optional(),
      emailVerified: z.boolean().optional(),
    })

    const data = schema.parse(body)
    const caller = await resolveCaller(request)
    const existing = await prisma.user.findUnique({
      where: { id },
      select: { role: true },
    })
    if (!existing) {
      return NextResponse.json({ error: 'User not found', code: 'NOT_FOUND' }, { status: 404 })
    }

    if (data.role === 'SUPERADMIN' && caller?.role !== 'SUPERADMIN') {
      return NextResponse.json({ error: 'Forbidden', code: 'FORBIDDEN' }, { status: 403 })
    }
    if (existing.role === 'SUPERADMIN' && caller?.role !== 'SUPERADMIN') {
      return NextResponse.json({ error: 'Forbidden', code: 'FORBIDDEN' }, { status: 403 })
    }

    const user = await prisma.user.update({
      where: { id },
      data,
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        avatar: true,
        role: true,
        emailVerified: true,
        updatedAt: true,
      },
    })

    return NextResponse.json(user)
  } catch (error) {
    if (error instanceof z.ZodError) return zodErrorResponse(error)
    return prismaErrorResponse(error, 'update user')
  }
}

// DELETE /api/admin/users/[id] - Delete user
export async function DELETE(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params
    const caller = await resolveCaller(request)
    if (caller?.id === id) {
      return NextResponse.json(
        { error: 'You cannot delete your own account', code: 'DELETE_SELF' },
        { status: 403 }
      )
    }

    const target = await prisma.user.findUnique({ where: { id }, select: { role: true } })
    if (!target) {
      return NextResponse.json({ error: 'User not found', code: 'NOT_FOUND' }, { status: 404 })
    }
    if (target.role === 'SUPERADMIN') {
      if (caller?.role !== 'SUPERADMIN') {
        return NextResponse.json({ error: 'Forbidden', code: 'FORBIDDEN' }, { status: 403 })
      }
      const superAdmins = await prisma.user.count({ where: { role: 'SUPERADMIN' } })
      if (superAdmins <= 1) {
        return NextResponse.json(
          { error: 'Cannot delete the last super admin', code: 'LAST_SUPERADMIN' },
          { status: 409 }
        )
      }
    }

    await prisma.user.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    return prismaErrorResponse(error, 'delete user')
  }
}
