'use client'

import { useState } from 'react'
import Header from "@/components/alafaq/Header";
import Footer from "@/components/alafaq/Footer";
import { authClient } from '@/lib/better-auth/auth-client'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const { error: signInError } = await authClient.signIn.email({
        email: email.trim(),
        password,
      })
      if (signInError) {
        switch (signInError.status) {
          case 400:
          case 401:
            setError('البريد الإلكتروني أو كلمة المرور غير صحيحة')
            break
          case 403:
            setError('رفض الخادم طلب الدخول. تأكد من استخدام عنوان الموقع الصحيح.')
            break
          case 429:
            setError('محاولات كثيرة. يرجى الانتظار قبل المحاولة مرة أخرى.')
            break
          default:
            setError('خدمة تسجيل الدخول غير متاحة حالياً. حاول مرة أخرى.')
        }
        return
      }
      const session = await authClient.getSession({ fetchOptions: { cache: 'no-store' } })
      if (!session.data?.user) {
        setError('تعذر تأكيد جلسة الدخول. تأكد من السماح بملفات تعريف الارتباط وحاول مرة أخرى.')
        return
      }
      // Force a fresh request through the role-checking proxy after sign-in.
      window.location.replace('/admin')
    } catch {
      setError('تعذر الاتصال بالخادم. حاول مرة أخرى.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 flex items-center justify-center bg-gray-50 py-12">
        <div className="bg-white rounded-sm border border-gray-200 shadow-sm p-8 w-full max-w-md">
          <h1 className="text-2xl font-bold text-gray-900 mb-6 text-center">تسجيل الدخول</h1>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">البريد الإلكتروني</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
                suppressHydrationWarning
                className="w-full px-4 py-2 border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#005C9D]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">كلمة المرور</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
                suppressHydrationWarning
                className="w-full px-4 py-2 border border-gray-300 rounded-sm text-sm focus:outline-none focus:border-[#005C9D]"
              />
            </div>
            {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#005C9D] text-white py-2 rounded-sm text-sm hover:bg-[#004d82] transition-colors disabled:opacity-50"
            >
              {loading ? 'جاري الدخول...' : 'دخول'}
            </button>
          </form>
          <p className="text-xs text-gray-500 mt-4 text-center">
            ليس لديك حساب؟ <a href="/auth/register" className="text-[#005C9D] hover:underline">سجل الآن</a>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
