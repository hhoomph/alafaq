import sanitizeHtmlPkg from 'sanitize-html'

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

// Tags safe to keep in published articles.
const allowedTags = [
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'p',
  'br',
  'hr',
  'b',
  'i',
  'u',
  'em',
  'strong',
  'a',
  'ul',
  'ol',
  'li',
  'blockquote',
  'pre',
  'code',
  'img',
  'figure',
  'figcaption',
  'table',
  'thead',
  'tbody',
  'tr',
  'td',
  'th',
  'caption',
  'small',
  'sub',
  'sup',
  'mark',
  'del',
  'ins',
  'span',
  'div',
]

const allowedAttributes: Record<string, string[]> = {
  '*': ['class', 'id', 'title', 'lang', 'dir', 'aria-label', 'aria-hidden'],
  a: ['href', 'target', 'rel'],
  img: ['src', 'alt', 'width', 'height', 'loading'],
  table: ['border', 'cellpadding', 'cellspacing'],
  td: ['colspan', 'rowspan'],
  th: ['colspan', 'rowspan'],
}

// Pure server-side HTML sanitizer (no DOM/jsdom required), safe for Next.js SSR on Vercel.
export function sanitizeHtml(html: string): string {
  let cleaned = sanitizeHtmlPkg(html, {
    allowedTags,
    allowedAttributes,
    allowedSchemes: ['http', 'https', 'mailto'],
    allowedIframeHostnames: [],
    disallowedTagsMode: 'discard',
    nonTextTags: ['script', 'style', 'textarea'],
  })

  // Belt-and-suspenders: strip any remaining forbidden tags and attributes.
  cleaned = cleaned.replace(
    new RegExp(`</?(?:${forbiddenTags.join('|')})\\b[^>]*>`, 'gi'),
    '',
  )
  cleaned = cleaned.replace(
    new RegExp(`\\s(?:${forbiddenAttrs.join('|')})="[^"]*"`, 'gi'),
    '',
  )

  return cleaned
}
