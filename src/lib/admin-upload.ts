import { z } from 'zod'

const destination = z.discriminatedUnion('direct', [
  z.object({ direct: z.literal(false) }),
  z.object({ direct: z.literal(true), name: z.string(), url: z.url({ protocol: /^https$/ }) }),
])

export async function attachUpload(form: FormData, folder: 'pdf' | 'uploads', file: File) {
  const response = await fetch('/api/admin/storage/upload', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ folder, type: file.type, size: file.size }),
  })
  if (!response.ok) throw new Error('Could not prepare upload')
  const target = destination.parse(await response.json())
  if (!target.direct) {
    form.append('file', file)
    return
  }
  const result = await fetch(target.url, {
    method: 'PUT', body: file, credentials: 'omit', headers: { 'Content-Type': file.type },
  })
  if (!result.ok) throw new Error('Object upload failed')
  form.append('uploadedName', target.name)
}
