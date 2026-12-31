import { prepareUpload, privateStorage, uploadSpec } from '@/lib/storage'
import { auth } from '@/lib/better-auth'
import { prisma } from '@/lib/prisma'

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })
  const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { role: true } })
  if (user?.role !== 'ADMIN' && user?.role !== 'SUPERADMIN') {
    return Response.json({ error: 'Forbidden' }, { status: 403 })
  }
  if (!privateStorage) return Response.json({ direct: false })
  const input = uploadSpec.safeParse(await request.json().catch(() => null))
  if (!input.success) return Response.json({ error: 'Invalid upload' }, { status: 400 })
  const upload = await prepareUpload(input.data)
  return Response.json({ direct: true, ...upload }, { headers: { 'Cache-Control': 'no-store' } })
}
