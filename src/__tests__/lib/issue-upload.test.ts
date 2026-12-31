// @vitest-environment node
import { afterEach, expect, it, vi } from 'vitest'
import { NextRequest } from 'next/server'
import { POST } from '@/app/api/admin/issues/route'
import { attachUpload, MAX_INLINE_PDF_BYTES } from '@/lib/admin-upload'
import { uploadFile, verifyUpload } from '@/lib/storage'
import { prisma } from '@/lib/prisma'

vi.mock('@/lib/prisma', () => ({ prisma: { issue: { create: vi.fn().mockResolvedValue({ id: '1' }) } } }))
vi.mock('@/lib/storage', () => ({
  STORAGE_TYPE: 's3', privateStorage: true, verifyUpload: vi.fn(),
  uploadFile: vi.fn(async (_body: Buffer, key: string) => ({ url: `/api/pdf?file=${key.slice(4)}` })),
}))

afterEach(() => {
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

function submit(body: FormData) {
  body.set('issueNumber', '178')
  body.set('isPremium', 'true')
  return POST(new NextRequest('https://example.org/api/admin/issues', { method: 'POST', body }))
}

it('uploads a 3,185,183-byte private PDF server-side without a browser PUT', async () => {
  const fetchMock = vi.fn()
  vi.stubGlobal('fetch', fetchMock)
  const form = new FormData()
  const file = new File([new Uint8Array(3185183)], 'issue.pdf', { type: 'application/pdf' })
  await attachUpload(form, 'pdf', file)
  expect(fetchMock).not.toHaveBeenCalled()
  expect((await submit(form)).status).toBe(201)
  const [bytes, key, type] = vi.mocked(uploadFile).mock.calls[0]
  expect(bytes.length).toBe(file.size)
  expect(type).toBe(file.type)
  expect(key).toMatch(/^pdf\/b2-[a-f0-9-]{36}\.pdf$/)
  expect(prisma.issue.create).toHaveBeenCalledWith({
    data: expect.objectContaining({ pdfUrl: `/api/pdf?file=${key.slice(4)}`, isPremium: true }),
  })
})

it('keeps larger PDFs on the signed upload and verification path', async () => {
  const name = `b2-${crypto.randomUUID()}.pdf`
  const url = 'https://example.org/upload'
  vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(Response.json({ direct: true, name, url }))
    .mockResolvedValueOnce(new Response()))
  const form = new FormData()
  const size = MAX_INLINE_PDF_BYTES + 1
  const file = new File([new Uint8Array(size)], 'issue.pdf', { type: 'application/pdf' })
  vi.mocked(verifyUpload).mockResolvedValueOnce({ name, size, type: file.type, url: `/api/pdf?file=${name}` })
  await attachUpload(form, 'pdf', file)
  expect(fetch).toHaveBeenCalledWith(url, expect.objectContaining({ method: 'PUT', body: file }))
  expect(form.has('file')).toBe(false)
  expect((await submit(form)).status).toBe(201)
  expect(verifyUpload).toHaveBeenCalledWith('pdf', name)
  expect(uploadFile).not.toHaveBeenCalled()
})
