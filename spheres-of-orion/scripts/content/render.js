import MarkdownIt from 'markdown-it'
import sanitize from 'sanitize-html'

const markdown = new MarkdownIt({ html: false, linkify: false })

export function render(text) {
  const tokens = markdown.parse(text, {})
  for (const block of tokens) {
    for (const token of block.children ?? []) {
      if (token.type === 'image') throw new Error('Image references are not supported yet')
      if (token.type === 'link_open') {
        const href = token.attrGet('href')
        if (!/^https?:\/\//i.test(href) || !URL.canParse(href)) {
          throw new Error('Expected an absolute HTTP(S) link')
        }
      }
    }
  }
  const html = markdown.renderer.render(tokens, markdown.options, {})
  return sanitize(html, {
    allowedTags: [
      'p', 'br', 'hr', 'strong', 'em', 's', 'blockquote', 'pre', 'code', 'a',
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li',
      'table', 'thead', 'tbody', 'tr', 'th', 'td',
    ],
    allowedAttributes: { a: ['href', 'title'], ol: ['start'] },
    allowedSchemes: ['http', 'https'],
    allowProtocolRelative: false,
  })
}
