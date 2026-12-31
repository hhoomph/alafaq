import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { auth } from '@/lib/better-auth'
import { prisma } from '@/lib/prisma'

type BetterAuthSession = {
  user: {
    id: string
    email: string
    name?: string
    image?: string | null
    emailVerified: boolean
    role?: string
  }
  session: {
    id: string
    userId: string
    expiresAt: Date
  }
}

export async function proxy(request: NextRequest) {
  const isAdminApi = request.nextUrl.pathname.startsWith('/api/admin')
  let session: BetterAuthSession | null = null
  try {
    session = (await auth.api.getSession({
      headers: request.headers,
      query: { disableCookieCache: isAdminApi },
    })) as BetterAuthSession | null
  } catch (error) {
    // Keep public pages working if the auth service or database is down.
    console.error('Proxy session lookup failed:', error)
    if (isAdminApi) return verificationUnavailable()
  }

  const isAuth = !!session
  const isAuthPage = request.nextUrl.pathname.startsWith('/auth') ||
                     request.nextUrl.pathname.startsWith('/login') ||
                     request.nextUrl.pathname.startsWith('/register')

  // Resolve the role from the database (better-auth session payloads
  // may not include custom user fields such as `role`).
  let role: string | null = null
  if (session?.user?.id) {
    // Retry only failed reads, never a denied role or the upload itself.
    const attempts = isAdminApi ? 2 : 1
    for (let attempt = 1; attempt <= attempts; attempt++) {
      try {
        const dbUser = await prisma.user.findUnique({
          where: { id: session.user.id },
          select: { role: true },
        })
        role = dbUser?.role ?? null
        break
      } catch {
        if (isAdminApi && attempt === attempts) {
          console.error('Admin role lookup failed after retry')
          return verificationUnavailable()
        }
      }
    }
  }

  // Redirect authenticated users away from auth pages
  if (isAuth && isAuthPage) {
    const destination = role === 'ADMIN' || role === 'SUPERADMIN' ? '/admin' : '/'
    return NextResponse.redirect(new URL(destination, request.url))
  }

  // Protect admin routes
  if (request.nextUrl.pathname.startsWith('/admin')) {
    if (!isAuth) {
      return NextResponse.redirect(new URL('/auth/login', request.url))
    }

    // Only allow admin users
    if (role !== 'ADMIN' && role !== 'SUPERADMIN') {
      return NextResponse.redirect(new URL('/', request.url))
    }
  }

  // Protect API admin routes
  if (isAdminApi) {
    if (!isAuth || !role) {
      return NextResponse.json({ error: 'Unauthorized', code: 'UNAUTHORIZED' }, { status: 401 })
    }

    if (role !== 'ADMIN' && role !== 'SUPERADMIN') {
      return NextResponse.json({ error: 'Forbidden', code: 'FORBIDDEN' }, { status: 403 })
    }
  }

  // Optional: Attach user info to headers for server components
  if (isAuth && session) {
    const requestHeaders = new Headers(request.headers)
    requestHeaders.set('x-user-id', session.user.id)
    requestHeaders.set('x-user-role', String(role))
    requestHeaders.set('x-user-email', session.user.email)

    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    })
  }

  return NextResponse.next()
}

function verificationUnavailable() {
  return NextResponse.json(
    { error: 'Admin verification unavailable', code: 'INTERNAL_ERROR' },
    { status: 503, headers: { 'Cache-Control': 'no-store' } },
  )
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     * - api/auth (Better Auth routes)
     */
    '/((?!_next/static|_next/image|favicon.ico|public|api/auth).*)',
  ],
}
