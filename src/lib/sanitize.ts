import DOMPurify from 'isomorphic-dompurify'

const purify = DOMPurify

// Tags/attributes that must never appear in published article content.
const forbiddenTags = [
  'script',
  'style',
  'iframe',
  'object',
  'embed',
  'form',
  'input',
  'button',
  'textarea',
  'select',
  'svg',
  'math',
]

const forbiddenAttrs = ['style', 'srcset']

export function sanitizeHtml(html: string): string {
  return purify.sanitize(html, {
    FORBID_TAGS: forbiddenTags,
    FORBID_ATTR: forbiddenAttrs,
  })
}
