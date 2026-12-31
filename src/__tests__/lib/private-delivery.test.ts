import { beforeEach, expect, it, vi } from 'vitest'
import { deliverPrivate } from '@/lib/private-delivery'

const mocks = vi.hoisted(() => ({
  issue: vi.fn(), media: vi.fn(), session: vi.fn(), user: vi.fn(), sign: vi.fn(),
}))
vi.mock('@/lib/better-auth', () => ({ auth: { api: { getSession: mocks.session } } }))
vi.mock('@/lib/prisma', () => ({ prisma: {
  issue: { findFirst: mocks.issue }, media: { findFirst: mocks.media }, user: { findUnique: mocks.user },
} }))
vi.mock('@/lib/storage', () => ({ getFileUrl: (key: string) => key, signedDownload: mocks.sign }))

const request = new Request('https://example.org/api/pdf')
beforeEach(() => {
  vi.resetAllMocks()
  mocks.issue.mockResolvedValue({ isPremium: true })
  mocks.session.mockResolvedValue({ user: { id: 'reader' } })
  mocks.sign.mockResolvedValue('https://example.org/signed')
})

it('does not sign unregistered files or guest requests for premium issues', async () => {
  mocks.session.mockResolvedValue(null)
  expect((await deliverPrivate(request, 'uploads', 'image.png')).status).toBe(404)
  expect((await deliverPrivate(request, 'pdf', 'issue.pdf')).status).toBe(401)
  expect(mocks.sign).not.toHaveBeenCalled()
})

it.each([
  ['ADMIN', 'PENDING', -10000, 307],
  ['READER', 'ACTIVE', 60000, 307],
  ['READER', 'ACTIVE', -10000, 403],
  ['READER', 'CANCELLED', 60000, 403],
] as const)('checks %s subscription %s ending in %i ms', async (role, status, end, expected) => {
  mocks.user.mockResolvedValue({ role, subscription: { status, startDate: new Date(0), endDate: new Date(Date.now() + end) } })
  const response = await deliverPrivate(request, 'pdf', 'issue.pdf')
  expect(response.status).toBe(expected)
  expect(response.headers.get('Cache-Control')).toContain('no-store')
  expect(mocks.sign).toHaveBeenCalledTimes(expected === 307 ? 1 : 0)
})
