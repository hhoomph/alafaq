'use client'
// Data-fetching effects set loading/error state on mount; this pattern is intentional.
/* eslint-disable react-hooks/set-state-in-effect */

import { useState, useEffect, useCallback } from 'react'
import type { UserRole } from '@/generated/prisma/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button, buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Plus,
  Search,
  Edit,
  Trash2,
  RotateCw,
} from 'lucide-react'
import Link from 'next/link'
import { useLanguage } from '@/lib/i18n/language-context'
import { readApiError } from '@/lib/admin-client'

interface User {
  id: string
  email: string
  name: string
  phone: string | null
  role: UserRole
  emailVerified: boolean
  createdAt: string
  _count: {
    comments: number
    mediaUploads: number
  }
}

export default function AdminUsersPage() {
  const { t, language } = useLanguage()
  const dateLocale = language === 'fa' ? 'fa-IR' : 'ar-KW'
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [actionError, setActionError] = useState('')
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState<string>('all')

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const params = new URLSearchParams()
      if (roleFilter !== 'all') {
        params.set('role', roleFilter)
      }
      params.set('limit', '50')

      const response = await fetch(`/api/admin/users?${params}`)
      if (response.ok) {
        const data = await response.json()
        setUsers(data.users ?? [])
      } else {
        setLoadError(await readApiError(response, t, t('users.failedLoad')))
      }
    } catch (error) {
      console.error('Error fetching users:', error)
      setLoadError(t('users.failedLoad'))
    } finally {
      setLoading(false)
    }
  }, [roleFilter, t])

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  const handleDelete = async (userId: string) => {
    if (!confirm(t('users.confirmDelete'))) {
      return
    }

    setActionError('')
    setDeletingId(userId)
    try {
      const response = await fetch('/api/admin/users', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      })

      if (response.ok) {
        setUsers((current) => current.filter((user) => user.id !== userId))
      } else {
        setActionError(await readApiError(response, t, t('users.failedDelete')))
      }
    } catch (error) {
      console.error('Error deleting user:', error)
      setActionError(t('users.failedDelete'))
    } finally {
      setDeletingId(null)
    }
  }

  const getRoleBadgeColor = (role: UserRole) => {
    switch (role) {
      case 'SUPERADMIN':
        return 'bg-purple-100 text-purple-800'
      case 'ADMIN':
        return 'bg-blue-100 text-blue-800'
      case 'EDITOR':
        return 'bg-green-100 text-green-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getRoleLabel = (role: UserRole) => {
    switch (role) {
      case 'SUPERADMIN':
        return t('common.superAdmin')
      case 'ADMIN':
        return t('common.admin')
      case 'EDITOR':
        return t('common.editor')
      default:
        return t('common.reader')
    }
  }

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.email.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-col sm:flex-row gap-2 flex-1">
          <div className="relative flex-1 sm:max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" aria-hidden="true" />
            <Input
              placeholder={t('users.searchPlaceholder')}
              aria-label={t('users.searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant={roleFilter === 'all' ? 'default' : 'outline'}
              onClick={() => setRoleFilter('all')}
            >
              {t('common.all')}
            </Button>
            <Button
              type="button"
              variant={roleFilter === 'ADMIN' ? 'default' : 'outline'}
              onClick={() => setRoleFilter('ADMIN')}
            >
              {t('common.admins')}
            </Button>
            <Button
              type="button"
              variant={roleFilter === 'EDITOR' ? 'default' : 'outline'}
              onClick={() => setRoleFilter('EDITOR')}
            >
              {t('common.editors')}
            </Button>
            <Button
              type="button"
              variant={roleFilter === 'READER' ? 'default' : 'outline'}
              onClick={() => setRoleFilter('READER')}
            >
              {t('common.readers')}
            </Button>
          </div>
        </div>
        <Link href="/admin/users/new" className={`${buttonVariants()} w-full sm:w-auto`}>
          <Plus className="w-4 h-4 mr-2" aria-hidden="true" />
          {t('users.newUser')}
        </Link>
      </div>

      {actionError && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2" role="alert">
          {actionError}
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{t('users.title', { count: filteredUsers.length })}</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-gray-500" role="status">{t('common.loading')}</div>
          ) : loadError ? (
            <div className="flex flex-col items-center gap-3 py-8 text-center">
              <p className="text-sm text-red-600" role="alert">{loadError}</p>
              <Button type="button" variant="outline" onClick={() => fetchUsers()}>
                <RotateCw className="w-4 h-4" aria-hidden="true" />
                {t('common.retry')}
              </Button>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="text-center py-8 text-gray-500">{t('users.noUsers')}</div>
          ) : (
            <div className="space-y-3">
              {filteredUsers.map((user) => (
                <div
                  key={user.id}
                  className="flex flex-col gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-gray-600 to-gray-400 text-white flex items-center justify-center text-lg font-medium flex-shrink-0">
                      {user.name[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h3 className="text-sm font-medium text-gray-900 truncate max-w-full">
                          {user.name}
                        </h3>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getRoleBadgeColor(user.role)}`}>
                          {getRoleLabel(user.role)}
                        </span>
                        {user.emailVerified && (
                          <Badge variant="default" className="bg-green-100 text-green-800">
                            {t('common.verified')}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mb-1 break-all">{user.email}</p>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
                        {user.phone && <span>{user.phone}</span>}
                        {user.phone && <span aria-hidden="true">•</span>}
                        <span>{t('users.comments', { count: user._count.comments })}</span>
                        <span aria-hidden="true">•</span>
                        <span>
                          {new Date(user.createdAt).toLocaleDateString(dateLocale, { timeZone: 'UTC' })}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0 self-end sm:self-auto">
                    <Link
                      href={`/admin/users/${user.id}/edit`}
                      className={buttonVariants({ variant: 'ghost', size: 'sm' })}
                      aria-label={`${t('common.edit')}: ${user.name}`}
                      title={t('common.edit')}
                    >
                      <Edit className="w-4 h-4" aria-hidden="true" />
                    </Link>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(user.id)}
                      disabled={deletingId === user.id}
                      className="text-red-600 hover:text-red-700"
                      aria-label={`${t('common.delete')}: ${user.name}`}
                      title={t('common.delete')}
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

