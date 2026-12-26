'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { authClient } from '@/lib/better-auth/auth-client'
import type { Session } from '@/lib/better-auth'
import AdminShell from '@/components/admin/AdminShell'

interface User {
  id: string
  name?: string | null
  email?: string | null
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const session = (await authClient.getSession()) as unknown as Session | null
        if (session?.user) {
          setUser({ id: session.user.id, name: session.user.name, email: session.user.email })
        }
      } catch (e) {
        console.error('Failed to get session:', e)
      } finally {
        setLoading(false)
      }
    }
    fetchSession()
  }, [])

  const handleLogout = async () => {
    await authClient.signOut()
    router.push('/auth/login')
  }

  return (
    <AdminShell user={user} loading={loading} onLogout={handleLogout}>
      {children}
    </AdminShell>
  )
}
