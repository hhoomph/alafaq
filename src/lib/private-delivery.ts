import { auth } from '@/lib/better-auth'
import { prisma } from '@/lib/prisma'
import { getFileUrl, signedDownload } from '@/lib/storage'

export async function deliverPrivate(request: Request, folder: 'pdf' | 'uploads', name: string) {
  const key = `${folder}/${name}`
  const url = getFileUrl(key)
  const headers = { 'Cache-Control': 'private, no-store' }
  const missing = () => new Response(null, { status: 404, headers })

  if (folder === 'pdf') {
    // When multiple issues reference the same object, the stricter policy wins.
    const issue = await prisma.issue.findFirst({
      where: { pdfUrl: url }, orderBy: { isPremium: 'desc' }, select: { isPremium: true },
    })
    if (!issue) return missing()
    if (issue.isPremium) {
      const session = await auth.api.getSession({ headers: request.headers })
      if (!session) return new Response(null, { status: 401, headers })
      const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { role: true, subscription: { select: { status: true, startDate: true, endDate: true } } },
      })
      const subscription = user?.subscription
      const now = new Date()
      const active = subscription?.status === 'ACTIVE' && subscription.startDate <= now && now < subscription.endDate
      if (!active && user?.role !== 'ADMIN' && user?.role !== 'SUPERADMIN') {
        return new Response(null, { status: 403, headers })
      }
    }
  } else {
    const media = await prisma.media.findFirst({ where: { url, filename: name }, select: { id: true } })
    if (!media) return missing()
  }
  const location = await signedDownload(key, request.method)
  return new Response(null, { status: 307, headers: { ...headers, Location: location } })
}
