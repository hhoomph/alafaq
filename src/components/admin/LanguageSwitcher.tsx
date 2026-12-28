'use client'

import { useLanguage } from '@/lib/i18n/language-context'
import type { Language } from '@/lib/i18n/language-context'

const options: { value: Language; label: string }[] = [
  { value: 'fa', label: 'فارسی' },
  { value: 'ar', label: 'العربية' },
]

export function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage()

  return (
    <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden" role="group" aria-label="Language">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => setLanguage(option.value)}
          aria-pressed={language === option.value}
          className={`
            px-3 py-1.5 text-sm font-medium transition-colors
            ${language === option.value
              ? 'bg-primary text-white'
              : 'text-gray-600 hover:bg-gray-100'}
          `}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
