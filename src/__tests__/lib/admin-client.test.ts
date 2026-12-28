import { describe, it, expect } from 'vitest'
import { getApiErrorMessage, isCssGradient, toDateTimeLocalValue } from '@/lib/admin-client'
import { translate } from '@/lib/i18n/language-context'

describe('admin client helpers', () => {
  it('maps API error codes to translated messages', () => {
    const t = (key: string) => translate('ar', key)
    expect(getApiErrorMessage({ error: 'English', code: 'DUPLICATE_SLUG' }, t, 'fallback')).toBe(
      translate('ar', 'errors.DUPLICATE_SLUG')
    )
  })

  it('falls back to API error message for unknown codes', () => {
    const t = (key: string) => translate('ar', key)
    expect(getApiErrorMessage({ error: 'Server said no', code: 'UNKNOWN' }, t, 'fallback')).toBe(
      'Server said no'
    )
  })

  it('uses fallback for empty payloads', () => {
    const t = (key: string) => translate('ar', key)
    expect(getApiErrorMessage(null, t, 'fallback')).toBe('fallback')
  })

  it('formats local datetime values for datetime-local inputs', () => {
    const local = new Date(2026, 0, 2, 3, 4, 5)
    expect(toDateTimeLocalValue(local.toISOString())).toBe('2026-01-02T03:04')
    expect(toDateTimeLocalValue(null)).toBe('')
    expect(toDateTimeLocalValue('not-a-date')).toBe('')
  })

  it('detects CSS gradients', () => {
    expect(isCssGradient('linear-gradient(to left bottom, #000, #fff)')).toBe(true)
    expect(isCssGradient('from-red-500 to-red-600')).toBe(false)
    expect(isCssGradient(null)).toBe(false)
  })
})
