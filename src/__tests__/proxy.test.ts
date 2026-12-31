// @vitest-environment node
import { NextRequest } from 'next/server'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { unstable_doesMiddlewareMatch } from 'next/experimental/testing/server'
import { config, proxy } from '@/proxy'

const { getSession, findUnique } = vi.hoisted(() => ({ getSession: vi.fn(), findUnique: vi.fn() }))
vi.mock('@/lib/better-auth', () => ({ auth: { api: { getSession } } }))
vi.mock('@/lib/prisma', () => ({ prisma: { user: { findUnique } } }))

function upload() {
  return proxy(new NextRequest('https://example.org/api/admin/issues', {
    method: 'POST', body: new FormData(),
  }))
}

it('limits session checks to protected routes and auth redirects', () => {
  for (const url of ['/', '/fonts/alqabas-bold.ttf', '/api/pdf', '/api/auth/get-session', '/api/categories']) {
    expect(unstable_doesMiddlewareMatch({ config, url })).toBe(false)
  }
  for (const url of ['/admin', '/admin/issues', '/api/admin/issues', '/api/admin/users/1', '/auth/login']) {
    expect(unstable_doesMiddlewareMatch({ config, url })).toBe(true)
  }
})

it('does not retry an exhausted database pool', async () => {
  findUnique.mockRejectedValue(Object.assign(new Error(), { code: 'P2037' }))
  expect((await upload()).status).toBe(503)
  expect(findUnique).toHaveBeenCalledTimes(1)
})

beforeEach(() => {
  getSession.mockResolvedValue({ user: { id: '1', role: 'ADMIN', email: 'admin@example.org' } })
})
afterEach(() => {
  vi.resetAllMocks()
  vi.restoreAllMocks()
})

it.each(['ADMIN', 'SUPERADMIN'])('allows %s after a transient role lookup failure', async role => {
  findUnique.mockRejectedValueOnce(new Error()).mockResolvedValueOnce({ role })
  const response = await upload()
  expect(response.headers.get('x-middleware-next')).toBe('1')
  expect(getSession).toHaveBeenCalledWith(expect.objectContaining({ query: { disableCookieCache: true } }))
})

it('denies readers even when the session claims admin', async () => {
  findUnique.mockResolvedValue({ role: 'READER' })
  expect((await upload()).status).toBe(403)
  expect(findUnique).toHaveBeenCalledTimes(1)
})

it('rejects expired sessions before checking roles', async () => {
  getSession.mockResolvedValue(null)
  expect((await upload()).status).toBe(401)
  expect(findUnique).not.toHaveBeenCalled()
})

it('fails closed with 503 when role verification remains unavailable', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  findUnique.mockRejectedValue(new Error())
  expect((await upload()).status).toBe(503)
  expect(findUnique).toHaveBeenCalledTimes(2)
})
