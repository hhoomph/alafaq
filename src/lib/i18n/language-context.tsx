'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { fa } from './dictionaries/fa'
import { ar } from './dictionaries/ar'
import { en } from './dictionaries/en'

export type Language = 'fa' | 'ar'

type Dict = Record<string, unknown>

const dictionaries: Record<Language, Dict> = {
  fa: fa as unknown as Dict,
  ar: ar as unknown as Dict,
}

const fallbackDict = en as unknown as Dict
const STORAGE_KEY = 'admin-language'

function getNested(obj: Dict, path: string): string | null {
  const parts = path.split('.')
  let current: unknown = obj
  for (const part of parts) {
    if (typeof current !== 'object' || current === null) return null
    current = (current as Record<string, unknown>)[part]
  }
  return typeof current === 'string' ? current : null
}

export function translate(
  lang: Language,
  key: string,
  params?: Record<string, string | number>
): string {
  const dict = dictionaries[lang]
  let text = getNested(dict, key) ?? getNested(fallbackDict, key) ?? key
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      text = text.split(`{${k}}`).join(String(v))
    }
  }
  return text
}

interface LanguageContextValue {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: string, params?: Record<string, string | number>) => string
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

export function LanguageProvider({
  children,
  pinned,
}: {
  children: React.ReactNode
  /** When set, the language is locked to this value and localStorage is ignored. */
  pinned?: Language
}) {
  const [language, setLanguageState] = useState<Language>(pinned ?? 'ar')

  useEffect(() => {
    if (pinned) return
    const stored = localStorage.getItem(STORAGE_KEY) as Language | null
    if (stored === 'fa' || stored === 'ar') {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLanguageState(stored)
    }
  }, [pinned])

  useEffect(() => {
    document.documentElement.lang = language
    document.documentElement.dir = 'rtl'
    if (!pinned) {
      localStorage.setItem(STORAGE_KEY, language)
    }
  }, [language, pinned])

  const setLanguage = useCallback(
    (lang: Language) => {
      // A pinned provider locks the language; setLanguage is a no-op.
      if (pinned) return
      setLanguageState(lang)
    },
    [pinned],
  )

  const t = useCallback(
    (key: string, params?: Record<string, string | number>) => translate(language, key, params),
    [language]
  )

  const value = useMemo(
    () => ({ language, setLanguage, t }),
    [language, setLanguage, t]
  )

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider')
  return ctx
}

