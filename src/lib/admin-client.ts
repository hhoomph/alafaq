type Translate = (key: string, params?: Record<string, string | number>) => string

export function getApiErrorMessage(data: unknown, t: Translate, fallback: string): string {
  if (data && typeof data === 'object') {
    const payload = data as { error?: unknown; code?: unknown }
    if (typeof payload.code === 'string') {
      const key = `errors.${payload.code}`
      const translated = t(key)
      if (translated !== key) return translated
    }
    if (typeof payload.error === 'string' && payload.error.trim()) {
      return payload.error
    }
  }
  return fallback
}

export async function readApiError(response: Response, t: Translate, fallback: string): Promise<string> {
  try {
    const data: unknown = await response.json()
    return getApiErrorMessage(data, t, fallback)
  } catch {
    return fallback
  }
}

export function toDateTimeLocalValue(value: string | null | undefined): string {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const pad = (part: number) => String(part).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function isCssGradient(value: string | null | undefined): boolean {
  if (!value) return false
  return /(linear|radial|conic)-gradient\(/i.test(value)
}
