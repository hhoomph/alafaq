import { NextRequest, NextResponse } from 'next/server'
import { randomUUID } from 'node:crypto'
import { prisma } from '@/lib/prisma'
import { Prisma, UserRole } from '@/generated/prisma/client'
import { z } from 'zod'
import { hashPassword } from 'better-auth/crypto'
import { auth } from '@/lib/better-auth'
import { parsePagination, prismaErrorResponse, zodErrorResponse } from '@/lib/admin-api'

const roleEnum = z.enum(['READER', 'EDITOR', 'ADMIN', 'SUPERADMIN'])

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

// GET /api/admin/users - List all users
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const role = searchParams.get('role') || undefined
    const { limit, offset } = parsePagination(searchParams, 20)

    const where: Prisma.UserWhereInput = {}
    if (role) {
      if (role === 'ADMIN') {
        where.role = { in: ['ADMIN', 'SUPERADMIN'] }
      } else if (roleEnum.safeParse(role).success) {
        where.role = role as UserRole
      } else {
        return NextResponse.json({ error: 'Invalid role filter', code: 'VALIDATION_ERROR' }, { status: 400 })
      }
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          name: true,
          phone: true,
          avatar: true,
          role: true,
          emailVerified: true,
          createdAt: true,
          updatedAt: true,
          subscription: true,
          preferences: true,
          _count: { select: { comments: true, mediaUploads: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset,
      }),
      prisma.user.count({ where }),
    ])

    return NextResponse.json({ users, total, limit, offset })
  } catch (error) {
    return prismaErrorResponse(error, 'fetch users')
  }
}

// POST /api/admin/users - Create user
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const userSchema = z.object({
      email: z.string().trim().email(),
      password: z.string().min(6),
      name: z.string().trim().min(1),
      phone: z.string().optional().nullable(),
      role: roleEnum.optional(),
      emailVerified: z.boolean().optional(),
    })

    const data = userSchema.parse(body)
    const callerRole = request.headers.get('x-user-role')
    if (data.role === 'SUPERADMIN' && callerRole !== 'SUPERADMIN') {
      return NextResponse.json({ error: 'Forbidden', code: 'FORBIDDEN' }, { status: 403 })
    }

    const hashedPassword = await hashPassword(data.password)
    const userId = randomUUID()
    const user = await prisma.user.create({
      data: {
        id: userId,
        email: data.email,
        name: data.name,
        phone: data.phone || null,
        role: data.role || 'READER',
        emailVerified: data.emailVerified ?? false,
        preferences: {
          create: {
            topics: [],
            newsletter: false,
            notifications: true,
          },
        },
        accounts: {
          create: {
            id: randomUUID(),
            accountId: userId,
            providerId: 'credential',
            password: hashedPassword,
          },
        },
      },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        role: true,
        emailVerified: true,
        createdAt: true,
      },
    })

    return NextResponse.json(user, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) return zodErrorResponse(error)
    return prismaErrorResponse(error, 'create user')
  }
}

// PUT /api/admin/users - Update user
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId, ...updateData } = body

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required', code: 'VALIDATION_ERROR' }, { status: 400 })
    }

    const userUpdateSchema = z.object({
      name: z.string().trim().min(1).optional(),
      phone: z.string().optional().nullable(),
      role: roleEnum.optional(),
      emailVerified: z.boolean().optional(),
    })

    const data = userUpdateSchema.parse(updateData)
    const callerRole = request.headers.get('x-user-role')
    if (data.role === 'SUPERADMIN' && callerRole !== 'SUPERADMIN') {
      return NextResponse.json({ error: 'Forbidden', code: 'FORBIDDEN' }, { status: 403 })
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data,
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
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

// DELETE /api/admin/users - Delete user
export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId } = body

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required', code: 'VALIDATION_ERROR' }, { status: 400 })
    }

    const caller = await resolveCaller(request)
    if (caller?.id === userId) {
      return NextResponse.json(
        { error: 'You cannot delete your own account', code: 'DELETE_SELF' },
        { status: 403 }
      )
    }

    const target = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true },
    })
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

    await prisma.user.delete({
      where: { id: userId },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    return prismaErrorResponse(error, 'delete user')
  }
}
