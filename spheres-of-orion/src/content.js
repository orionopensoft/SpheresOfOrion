export class ContentError extends Error {}

async function request(file, signal) {
  const base = new URL(import.meta.env.BASE_URL + 'content/', document.baseURI)
  const response = await fetch(new URL(file, base), { signal })
  if (!response.ok) {
    throw new ContentError(response.status === 404 ? 'Content not found.' : 'Content is unavailable.')
  }
  try {
    return await response.json()
  } catch (error) {
    if (error instanceof SyntaxError) throw new ContentError('Invalid content format.')
    throw error
  }
}

export function validateNavigation(nodes, parent = null, seen = new Set()) {
  if (!Array.isArray(nodes)) throw new ContentError('Invalid directory.')
  for (const node of nodes) {
    if (!node || typeof node.id !== 'string' || !node.id || seen.has(node.id) ||
      node.parentId !== parent || typeof node.title !== 'string' || !node.title ||
      (!node.folder && !node.document)) throw new ContentError('Invalid directory entry.')
    seen.add(node.id)
    if (node.folder) validateNavigation(node.folder.children, node.id, seen)
    if (node.document) {
      const { status, file } = node.document
      if (status === 'empty') continue
      if (status !== 'available' || typeof file !== 'string' ||
        !/^documents\/[a-zA-Z0-9_-]+\.json$/.test(file)) {
        throw new ContentError('Invalid document reference.')
      }
    }
  }
  return nodes
}

export async function loadContent(signal) {
  return createContent(await request('manifest.json', signal))
}

export function createContent(manifest) {
  if (manifest?.version !== 1) throw new ContentError('Unsupported directory format.')
  const navigation = validateNavigation(manifest.navigation)
  const nodes = new Map()
  function index(children) {
    for (const node of children) {
      nodes.set(node.id, node)
      if (node.folder) index(node.folder.children)
    }
  }
  index(navigation)

  return {
    getNavigation: () => navigation,
    listDocuments: () => [...nodes.values()].filter(node => node.document),
    getSourceRevision: () => manifest.source?.revision,
    getBreadcrumbs(id) {
      if (!nodes.has(id)) return null
      const chain = []
      for (let node = nodes.get(id); node; node = nodes.get(node.parentId)) chain.unshift(node)
      return chain
    },
    async getDocument(id, signal) {
      const entry = nodes.get(id)?.document
      if (!entry) throw new ContentError('Document not found.')
      if (entry.status === 'empty') return null
      const data = await request(entry.file, signal)
      if (data?.id !== id || typeof data.html !== 'string' || !data.html.trim()) {
        throw new ContentError('Invalid document.')
      }
      return data.html
    },
  }
}
