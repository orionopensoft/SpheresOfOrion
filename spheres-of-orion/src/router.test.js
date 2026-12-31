import assert from 'node:assert/strict'
import test from 'node:test'
import { createContent, ContentError } from './content.js'
import { routeHref, selectedId } from './router.js'

test('selection round trips through a subpath while preserving unrelated parameters', () => {
  const current = 'https://example.org/orion/?lang=en&document=old#reader'
  const id = 'folder/caf\u00e9'
  const link = new URL(routeHref({ id }, current))
  assert.equal(selectedId(link.search), id)
  assert.equal(link.pathname, '/orion/')
  assert.equal(link.hash, '')
  assert.equal(routeHref({}, link.href), 'https://example.org/orion/?lang=en')
  assert.equal(selectedId('?lang=en'), null)
  assert.equal(selectedId('?document=folder/item'), 'folder/item')
})

test('empty and duplicate selections are distinct from home', () => {
  assert.equal(selectedId('?document='), '')
  assert.equal(selectedId('?document=a&document=b'), '')
})

test('manifest index resolves nested paired nodes and refuses unknown IDs', async () => {
  const empty = { id: 'group/item', title: 'Item', parentId: 'group', document: { status: 'empty' } }
  const group = { id: 'group', title: 'Group', parentId: null, folder: { children: [empty] },
    document: { status: 'available', file: 'documents/group.json' } }
  const library = createContent({ version: 1, source: { revision: 'fixture' }, navigation: [group] })
  assert.equal(library.getSourceRevision(), 'fixture')
  assert.deepEqual(library.getNavigation(), [group])
  assert.deepEqual(library.listDocuments(), [group, empty])
  assert.deepEqual(library.getBreadcrumbs(empty.id), [group, empty])
  assert.equal(await library.getDocument(empty.id), null)
  assert.equal(library.getBreadcrumbs('__proto__'), null)
  await assert.rejects(library.getDocument('../private'), ContentError)
})
