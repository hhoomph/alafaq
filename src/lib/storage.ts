import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3'
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises'
import path from 'node:path'

const STORAGE_TYPE = (process.env.STORAGE_TYPE ?? 'local').toLowerCase()
const S3_BUCKET = process.env.S3_BUCKET_NAME ?? ''
const S3_REGION = process.env.S3_REGION ?? ''
const S3_ACCESS_KEY = process.env.S3_ACCESS_KEY ?? ''
const S3_SECRET_KEY = process.env.S3_SECRET_KEY ?? ''

let s3: S3Client | null = null
const s3Ready =
  STORAGE_TYPE === 's3' &&
  Boolean(S3_BUCKET && S3_REGION && S3_ACCESS_KEY && S3_SECRET_KEY)

if (s3Ready) {
  s3 = new S3Client({
    region: S3_REGION,
    credentials: {
      accessKeyId: S3_ACCESS_KEY,
      secretAccessKey: S3_SECRET_KEY,
    },
  })
}

/** Publicly accessible URL for a stored object key. */
export function getFileUrl(key: string): string {
  if (s3Ready && s3) {
    return `https://${S3_BUCKET}.s3.${S3_REGION}.amazonaws.com/${key}`
  }
  return `/${key}`
}

/** Upload a buffer to S3 (production) or to public/<key> (local dev). */
export async function uploadFile(
  buffer: Buffer,
  key: string,
  contentType: string,
): Promise<{ key: string; url: string; size: number }> {
  if (s3Ready && s3) {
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

  const absDir = path.join(process.cwd(), 'public', path.dirname(key))
  await mkdir(absDir, { recursive: true })
  await writeFile(path.join(process.cwd(), 'public', key), buffer)
  return { key, url: `/${key}`, size: buffer.length }
}

/** Read a stored object back as a Buffer (S3 or local disk). */
export async function readFileStorage(key: string): Promise<Buffer> {
  if (s3Ready && s3) {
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
  if (s3Ready && s3) {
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
