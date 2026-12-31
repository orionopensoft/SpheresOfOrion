import { render } from './render.js'

function describe(entry) {
  const isFolder = entry.bytes === undefined
  const name = entry.path.split('/').at(-1)
  const stem = isFolder ? name : name.slice(0, -3)
  const prefix = /^(\d+)\.\s+/.exec(stem)
  const title = stem.slice(prefix?.[0].length ?? 0)
  const order = prefix ? Number(prefix[1]) : null
  const slug = title.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}\p{M}]+/gu, '-').replace(/^-|-$/g, '')
  if (!slug || (prefix && !Number.isSafeInteger(order))) throw new Error('Invalid name: ' + entry.path)
  return { ...entry, isFolder, stem, order, slug, title }
}

function compare(a, b) {
  return (a.order ?? Infinity) - (b.order ?? Infinity) ||
    (a.title < b.title ? -1 : a.title > b.title ? 1 : 0) || Number(b.isFolder) - Number(a.isFolder)
}

export function exportContent({ entries, ...source }) {
  const groups = new Map()
  for (const entry of entries) {
    const parent = entry.path.slice(0, Math.max(0, entry.path.lastIndexOf('/')))
    if (!groups.has(parent)) groups.set(parent, [])
    groups.get(parent).push(describe(entry))
  }
  const files = new Map()
  function children(parent, parentId) {
    const siblings = new Map()
    for (const item of (groups.get(parent) ?? []).sort(compare)) {
      const { slug, stem, title, order, path, bytes } = item
      const id = parentId ? parentId + '/' + slug : slug
      const key = item.isFolder ? 'folder' : 'document'
      if (!siblings.has(slug)) siblings.set(slug, { stem, node: { id, parentId, title, order } })
      const pair = siblings.get(slug)
      if (pair.stem !== stem || pair.node[key]) throw new Error('URL collision at ' + path)
      if (item.isFolder) {
        pair.node.folder = { path, children: children(path, id) }
        continue
      }
      const document = { path, status: bytes.length ? 'available' : 'empty' }
      pair.node.document = document
      if (!bytes.length) continue
      try {
        const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
        const html = render(text)
        if (!html.trim()) throw new Error('No visible Markdown')
        document.file = 'documents/' + encodeURIComponent(id).replaceAll('%', '_') + '.json'
        if (files.has(document.file)) throw new Error('Output collision')
        files.set(document.file, JSON.stringify({ id, html }))
      } catch (error) {
        throw new Error(path + ': ' + error.message, { cause: error })
      }
    }
    return [...siblings.values()].map(pair => pair.node)
  }
  const navigation = children('', null)
  if (!files.size) throw new Error('No readable Markdown found in LoreOfOrion')
  files.set('manifest.json', JSON.stringify({ version: 1, source, navigation }, null, 2))
  return files
}
