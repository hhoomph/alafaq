import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3'
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { z } from 'zod'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

const STORAGE_TYPE = (process.env.STORAGE_TYPE ?? 'local').trim().toLowerCase()
const endpoint = process.env.S3_ENDPOINT?.trim().replace(/\/$/, '')
const S3_BUCKET = process.env.S3_BUCKET_NAME ?? ''
const S3_REGION = process.env.S3_REGION ?? ''
const S3_ACCESS_KEY = process.env.S3_ACCESS_KEY ?? ''
const S3_SECRET_KEY = process.env.S3_SECRET_KEY ?? ''
export const privateStorage = STORAGE_TYPE === 's3' &&
  z.enum(['public', 'private']).parse(process.env.S3_BUCKET_VISIBILITY || 'public') === 'private'

export const uploadSpec = z.object({
  folder: z.enum(['pdf', 'uploads']),
  type: z.string(),
  size: z.number().int().positive().max(50 * 1024 * 1024),
}).refine(({ folder, type }) => folder === 'pdf' ? type === 'application/pdf' : /^(image|video|audio)\/[a-z0-9.+-]+$/i.test(type))

function privateClient() {
  const s3 = storageClient()
  if (!privateStorage || !s3) throw new Error('Private storage is not configured')
  return s3
}

export async function prepareUpload(input: z.infer<typeof uploadSpec>) {
  const ext = input.folder === 'pdf' ? 'pdf' : input.type.split('/')[1].split('+')[0]
  const name = `b2-${crypto.randomUUID()}.${ext}`
  const command = new PutObjectCommand({
    Bucket: S3_BUCKET, Key: `${input.folder}/${name}`, ContentType: input.type, ContentLength: input.size,
  })
  const url = await getSignedUrl(privateClient(), command, {
    expiresIn: 300, signableHeaders: new Set(['content-type', 'content-length']),
  })
  return { name, url }
}

export async function verifyUpload(folder: 'pdf' | 'uploads', value: FormDataEntryValue) {
  const name = z.string().regex(/^b2-[a-f0-9-]{36}\.[a-z0-9.-]+$/i).parse(value)
  const key = `${folder}/${name}`
  const head = await privateClient().send(new HeadObjectCommand({ Bucket: S3_BUCKET, Key: key }))
  const { type, size } = uploadSpec.parse({ folder, type: head.ContentType, size: head.ContentLength })
  return { name, type, size, url: getFileUrl(key) }
}

export function signedDownload(key: string, method: string) {
  const input = { Bucket: S3_BUCKET, Key: key }
  const command = method === 'HEAD' ? new HeadObjectCommand(input) : new GetObjectCommand(input)
  const expiresIn = z.coerce.number().int().min(60).max(3600).parse(process.env.S3_SIGNED_URL_EXPIRES || 900)
  return getSignedUrl(privateClient(), command, { expiresIn })
}

let client: S3Client | undefined

function storageClient() {
  if (STORAGE_TYPE === 'local') return null
  if (client) return client
  if (STORAGE_TYPE !== 's3') throw new Error('STORAGE_TYPE must be local or s3')
  if (!S3_BUCKET || !S3_REGION || !S3_ACCESS_KEY || !S3_SECRET_KEY) {
    throw new Error('Missing S3_BUCKET_NAME, S3_REGION, S3_ACCESS_KEY or S3_SECRET_KEY')
  }
  const region = z.string().regex(/^[a-z0-9-]+$/)
  if (endpoint && (!region.safeParse(S3_REGION).success || endpoint !== `https://s3.${S3_REGION}.backblazeb2.com`)) {
    throw new Error('S3_ENDPOINT must be the Backblaze B2 HTTPS endpoint matching S3_REGION')
  }
  client = new S3Client({
    ...(endpoint && {
      endpoint,
      forcePathStyle: true,
      // B2 does not support all optional AWS SDK checksum trailers.
      requestChecksumCalculation: 'WHEN_REQUIRED',
      responseChecksumValidation: 'WHEN_REQUIRED',
    }),
    region: S3_REGION,
    credentials: {
      accessKeyId: S3_ACCESS_KEY,
      secretAccessKey: S3_SECRET_KEY,
    },
  })
  return client
}

/** Publicly accessible URL for a stored object key. */
export function getFileUrl(key: string): string {
  if (privateStorage) {
    const [folder, name] = key.split('/')
    return `/api/${folder}?file=${encodeURIComponent(name)}`
  }
  if (storageClient()) {
    const base = endpoint ? `${endpoint}/${S3_BUCKET}` : `https://${S3_BUCKET}.s3.${S3_REGION}.amazonaws.com`
    return `${base}/${key.split('/').map(encodeURIComponent).join('/')}`
  }
  return `/${key}`
}

/** Upload a buffer to S3 (production) or to public/<key> (local dev). */
export async function uploadFile(
  buffer: Buffer,
  key: string,
  contentType: string,
): Promise<{ key: string; url: string; size: number }> {
  const s3 = storageClient()
  if (s3) {
    await s3.send(
      new PutObjectCommand({
        Bucket: S3_BUCKET,
        Key: key,
        Body: buffer,
        ContentType: contentType,
      }),
    )
    return { key, url: getFileUrl(key), size: buffer.length }
  }

  if (process.env.VERCEL === '1') {
    throw new Error('Vercel uploads require STORAGE_TYPE=s3 and persistent storage settings')
  }
  const absDir = path.join(process.cwd(), 'public', path.dirname(key))
  await mkdir(absDir, { recursive: true })
  await writeFile(path.join(process.cwd(), 'public', key), buffer)
  return { key, url: `/${key}`, size: buffer.length }
}

/** Read a stored object back as a Buffer (S3 or local disk). */
export async function readFileStorage(key: string): Promise<Buffer> {
  // Private objects must only be served through the authorized redirect path.
  if (privateStorage) return readFile(path.join(process.cwd(), 'public', key))
  // Existing /api/pdf and /api/uploads links may point to files shipped with the app.
  if (STORAGE_TYPE === 's3' && endpoint) {
    try {
      return await readFile(path.join(process.cwd(), 'public', key))
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
    }
  }
  const s3 = storageClient()
  if (s3) {
    const res = await s3.send(
      new GetObjectCommand({ Bucket: S3_BUCKET, Key: key }),
    )
    const chunks: Buffer[] = []
    for await (const chunk of res.Body as AsyncIterable<Buffer>) {
      chunks.push(chunk)
    }
    return Buffer.concat(chunks)
  }
  return readFile(path.join(process.cwd(), 'public', key))
}

/** Delete a stored object (S3 or local disk). */
export async function deleteFile(key: string): Promise<void> {
  const s3 = storageClient()
  if (s3) {
    await s3.send(new DeleteObjectCommand({ Bucket: S3_BUCKET, Key: key }))
    return
  }
  try {
    await unlink(path.join(process.cwd(), 'public', key))
  } catch {
    /* file may already be absent */
  }
}

export { STORAGE_TYPE }
