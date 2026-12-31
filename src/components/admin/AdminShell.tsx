'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  LayoutDashboard,
  Newspaper,
  FileText,
  Users,
  FolderOpen,
  UserCheck,
  Image,
  Settings,
  Menu,
  X,
  LogOut,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useLanguage } from '@/lib/i18n/language-context'
import { LanguageSwitcher } from '@/components/admin/LanguageSwitcher'

interface User {
  id: string
  name?: string | null
  email?: string | null
}

interface AdminShellProps {
  children: React.ReactNode
  user: User | null
  loading: boolean
  onLogout: () => void
}

export default function AdminShell({ children, user, loading, onLogout }: AdminShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [isDesktop, setIsDesktop] = useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const { t } = useLanguage()
  const sidebarRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const query = window.matchMedia('(min-width: 1024px)')
    const update = () => setIsDesktop(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  // Close the mobile drawer with Escape and lock page scroll while it is open.
  useEffect(() => {
    if (!sidebarOpen || isDesktop) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSidebarOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [sidebarOpen, isDesktop])

  const navigation = [
    { name: t('nav.dashboard'), href: '/admin', icon: LayoutDashboard },
    { name: t('nav.articles'), href: '/admin/articles', icon: FileText },
    { name: t('nav.categories'), href: '/admin/categories', icon: FolderOpen },
    { name: t('nav.authors'), href: '/admin/authors', icon: UserCheck },
    { name: t('nav.users'), href: '/admin/users', icon: Users },
    { name: t('nav.issues'), href: '/admin/issues', icon: Newspaper },
    { name: t('nav.media'), href: '/admin/media', icon: Image },
    { name: t('nav.settings'), href: '/admin/settings', icon: Settings },
  ]

  const activeItem = navigation.find(
    (item) =>
      pathname === item.href ||
      (item.href !== '/admin' && pathname.startsWith(`${item.href}/`))
  )

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center" role="status" aria-live="polite">
        <p className="text-gray-500">{t('common.loading')}</p>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <p className="text-gray-500 mb-4">{t('common.notAuthenticated')}</p>
          <Button onClick={() => router.push('/auth/login')}>{t('common.login')}</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 lg:flex">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        ref={sidebarRef}
        id="admin-sidebar"
        className={`
          fixed top-0 right-0 z-50 flex h-full w-64 flex-col bg-white border-l border-gray-200
          transform transition-transform duration-300 ease-in-out
          lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 lg:shrink-0
          ${sidebarOpen ? 'translate-x-0' : 'translate-x-full'}
        `}
        inert={!sidebarOpen && !isDesktop}
        aria-label={t('nav.adminPanel')}
      >
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200 shrink-0">
          <Link href="/admin" prefetch={false} className="text-xl font-bold text-primary" onClick={() => setSidebarOpen(false)}>
            {t('nav.adminPanel')}
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-gray-500 hover:text-gray-700 p-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label={t('nav.closeMenu')}
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-4 space-y-1" aria-label={t('nav.adminPanel')}>
          {navigation.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== '/admin' && pathname.startsWith(`${item.href}/`))

            return (
              <Link
                key={item.href}
                prefetch={false}
                href={item.href}
                className={`
                  flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium
                  transition-colors duration-200
                  ${isActive
                    ? 'bg-primary text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                  }
                `}
                onClick={() => setSidebarOpen(false)}
                aria-current={isActive ? 'page' : undefined}
              >
                <item.icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                {item.name}
              </Link>
            )
          })}
        </nav>

        <div className="shrink-0 p-4 border-t border-gray-200">
          <div className="flex items-center gap-3 mb-3 px-3">
            <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-sm font-medium shrink-0">
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {user?.name || t('common.user')}
              </p>
              <p className="text-xs text-gray-500 truncate">
                {user?.email}
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            className="w-full justify-start gap-2"
            onClick={onLogout}
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            {t('common.logout')}
          </Button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-white border-b border-gray-200 h-16 flex items-center px-4 lg:px-8">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden text-gray-500 hover:text-gray-700 mr-4 p-2 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label={t('nav.openMenu')}
            aria-controls="admin-sidebar"
            aria-expanded={sidebarOpen}
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="text-lg sm:text-xl font-semibold text-gray-900 truncate">
              {activeItem?.name || t('nav.dashboard')}
            </h1>
          </div>
          <div className="flex items-center ml-2">
            <LanguageSwitcher />
          </div>
        </header>

        {/* Page content */}
        <main className="p-4 lg:p-8 min-w-0">
          {children}
        </main>
      </div>
    </div>
  )
}
