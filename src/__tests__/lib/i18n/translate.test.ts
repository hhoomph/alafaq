import { describe, it, expect, beforeEach } from 'vitest'
import { translate } from '@/lib/i18n/language-context'

describe('i18n translate', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('returns Arabic translation by default language key', () => {
    expect(translate('ar', 'flipbook.next')).toBe('التالي')
  })

  it('returns Persian translation', () => {
    expect(translate('fa', 'flipbook.next')).toBe('بعدی')
  })

  it('returns key when missing in selected and fallback dictionaries', () => {
    expect(translate('ar', 'nav.home')).toBe('nav.home')
  })

  it('interpolates params', () => {
    expect(translate('ar', 'flipbook.issueLabel', { title: 'اليوم', number: 42 })).toBe(
      'اليوم — العدد 42'
    )
  })

  it('returns key when missing everywhere', () => {
    expect(translate('fa', 'missing.key')).toBe('missing.key')
  })
})
