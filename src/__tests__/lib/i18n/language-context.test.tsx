import { describe, it, expect, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import React from 'react'
import { LanguageProvider, useLanguage } from '@/lib/i18n/language-context'

function wrapper({ children }: { children: React.ReactNode }) {
  return <LanguageProvider>{children}</LanguageProvider>
}

describe('LanguageProvider', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.lang = 'ar'
  })

  it('defaults to Arabic and exposes translation function', () => {
    const { result } = renderHook(() => useLanguage(), { wrapper })
    expect(result.current.language).toBe('ar')
    expect(result.current.t('flipbook.next')).toBe('التالي')
  })

  it('switches language and persists to localStorage', () => {
    const { result } = renderHook(() => useLanguage(), { wrapper })

    act(() => result.current.setLanguage('fa'))

    expect(result.current.language).toBe('fa')
    expect(result.current.t('flipbook.next')).toBe('بعدی')
    expect(localStorage.getItem('admin-language')).toBe('fa')
    expect(document.documentElement.lang).toBe('fa')
  })

  it('reads stored language on mount', () => {
    localStorage.setItem('admin-language', 'fa')
    const { result } = renderHook(() => useLanguage(), { wrapper })
    expect(result.current.language).toBe('fa')
  })
})
