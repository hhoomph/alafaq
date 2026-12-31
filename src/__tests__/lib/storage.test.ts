import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { S3Client } from '@aws-sdk/client-s3'

beforeEach(() => {
  vi.resetModules()
  vi.stubEnv('STORAGE_TYPE', 's3')
  vi.stubEnv('S3_BUCKET_VISIBILITY', 'public')
  vi.stubEnv('S3_REGION', 'us-west-004')
  vi.stubEnv('S3_ENDPOINT', 'https://s3.us-west-004.backblazeb2.com/')
  vi.stubEnv('S3_BUCKET_NAME', 'test-bucket')
  vi.stubEnv('S3_ACCESS_KEY', 'test-id')
  vi.stubEnv('S3_SECRET_KEY', 'test-key')
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
})

it('uploads using B2 path-style addressing and returns a browser-safe URL', async () => {
  const send = vi.spyOn(S3Client.prototype, 'send').mockResolvedValue(undefined)
  const { uploadFile } = await import('@/lib/storage')
  const result = await uploadFile(Buffer.from('test'), 'pdf/no 178.pdf', 'application/pdf')
  expect(send.mock.contexts[0]).toMatchObject({ config: { forcePathStyle: true } })
  expect(result.url).toBe('https://s3.us-west-004.backblazeb2.com/test-bucket/pdf/no%20178.pdf')
})

it('preserves AWS URLs without an endpoint', async () => {
  vi.stubEnv('S3_ENDPOINT', '')
  vi.stubEnv('S3_REGION', 'us-east-1')
  const { getFileUrl } = await import('@/lib/storage')
  expect(getFileUrl('uploads/a.png')).toBe('https://test-bucket.s3.us-east-1.amazonaws.com/uploads/a.png')
})

it('rejects incomplete S3 settings instead of writing locally', async () => {
  vi.stubEnv('S3_SECRET_KEY', '')
  const { getFileUrl } = await import('@/lib/storage')
  expect(() => getFileUrl('uploads/a.png')).toThrow('S3_SECRET_KEY')
})

it('rejects a mismatched B2 region', async () => {
  vi.stubEnv('S3_REGION', 'eu-central-003')
  const { getFileUrl } = await import('@/lib/storage')
  expect(() => getFileUrl('pdf/test.pdf')).toThrow('S3_ENDPOINT')
})

it('signs private transfers locally and stores only stable application links', async () => {
  vi.stubEnv('S3_BUCKET_VISIBILITY', 'private')
  vi.stubEnv('S3_SIGNED_URL_EXPIRES', '900')
  const { prepareUpload, signedDownload, getFileUrl, uploadSpec } = await import('@/lib/storage')
  const spec = { folder: 'pdf', type: 'application/pdf', size: 6000000 } as const
  expect(uploadSpec.safeParse({ ...spec, size: 52428801 }).success).toBe(false)
  expect(uploadSpec.safeParse({ ...spec, type: 'image/jpeg' }).success).toBe(false)
  const { name, url } = await prepareUpload(spec)
  const put = new URL(url)
  expect(put.pathname).toBe(`/test-bucket/pdf/${name}`)
  expect(put.searchParams.get('X-Amz-Expires')).toBe('300')
  expect(put.searchParams.get('X-Amz-SignedHeaders')).toContain('content-type')
  expect(getFileUrl(`pdf/${name}`)).toBe(`/api/pdf?file=${name}`)
  const get = new URL(await signedDownload(`pdf/${name}`, 'GET'))
  expect(get.searchParams.get('X-Amz-Expires')).toBe('900')
})
