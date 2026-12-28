'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { authClient } from '@/lib/better-auth/auth-client'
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
        // Use a plain fetch with credentials so the httpOnly session
        // cookie set by better-auth is actually sent (the better-auth
        // client did not attach cookies for same-origin requests).
        const res = await fetch('/api/auth/get-session', { credentials: 'include' })
        if (!res.ok) throw new Error('Session check failed')
        const data = (await res.json()) as { user?: User & { id: string } } | null
        if (data?.user) {
          setUser({ id: data.user.id, name: data.user.name, email: data.user.email })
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
    try {
      await authClient.signOut()
    } catch (e) {
      console.error('Failed to sign out:', e)
    }
    router.replace('/auth/login')
    router.refresh()
  }

  return (
    <AdminShell user={user} loading={loading} onLogout={handleLogout}>
      {children}
    </AdminShell>
  )
}
