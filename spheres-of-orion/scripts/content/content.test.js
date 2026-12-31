import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { acquire, scanLocal } from './source.js'
import { exportContent } from './export.js'
import { render } from './render.js'

const doc = (path, text = 'Fixture') => ({ path, bytes: Buffer.from(text) })
const manifest = files => JSON.parse(files.get('manifest.json'))

test('local discovery preserves empty and nested folders, skips editor and workflow metadata', t => {
  const root = mkdtempSync(join(tmpdir(), 'orion-test-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  mkdirSync(join(root, 'New', 'Empty'), { recursive: true })
  mkdirSync(join(root, 'New', '.obsidian'))
  mkdirSync(join(root, '.github', 'workflows'), { recursive: true })
  writeFileSync(join(root, '.github', 'metadata.md'), 'excluded')
  writeFileSync(join(root, 'New', '.obsidian', 'secret.md'), 'excluded')
  writeFileSync(join(root, 'Root.md'), 'Fixture')
  const files = exportContent({ entries: scanLocal(root) })
  const [folder, page] = manifest(files).navigation
  assert.equal(manifest(files).navigation.length, 2)
  assert.deepEqual(folder.folder.children.map(n => n.title), ['Empty'])
  assert.equal(page.document.status, 'available')
  assert.equal(files.size, 2)
})

test('numeric ordering and separate paths for a matching folder and document', () => {
  const entries = [doc('Notes.md'), doc('10. Ten.md'), doc('2. Two.md'),
    { path: '2. Two' }, doc('2. Two/Empty.md', '')]
  const files = exportContent({ entries })
  const nodes = manifest(files).navigation
  assert.deepEqual(nodes.map(n => n.title), ['Two', 'Ten', 'Notes'])
  assert.equal(nodes[0].document.path, '2. Two.md')
  const child = nodes[0].folder.children[0]
  assert.equal(child.parentId, 'two')
  assert.deepEqual(child.document, { path: '2. Two/Empty.md', status: 'empty' })
  assert.deepEqual(files, exportContent({ entries: entries.reverse() }))
})

test('rejects collisions, invalid encoding, missing input and unsupported references', () => {
  assert.throws(() => exportContent({ entries: [doc('A.md'), doc('1. A.md')] }), /collision/)
  assert.throws(() => exportContent({ entries: [doc('Bad.md', [255])] }), /Bad.md/)
  assert.throws(() => exportContent({ entries: [] }), /No readable/)
  assert.throws(() => scanLocal(join(import.meta.dirname, 'missing-fixture')), /ENOENT/)
  assert.throws(() => render('[local](../file.md)'), /absolute/)
  assert.throws(() => render('![image](file.png)'), /Image/)
})

test('preserves structure while preventing active markup', () => {
  const html = render('## Title\n\n| A |\n|---|\n| **B** |\n\n<script>alert(1)</script>\n\n[unsafe](javascript:alert(1))\n\n[safe](https://example.org)')
  assert.match(html, /<h2>Title<\/h2>/)
  assert.match(html, /<table>/)
  assert.match(html, /<strong>B<\/strong>/)
  assert.match(html, /href="https:\/\/example.org"/)
  assert.doesNotMatch(html, /<script|href="javascript:/i)
})

test('reviewed Git snapshot matches inventory and emitted documents', () => {
  const pin = '6b908c48b8771639ff36277218428e4e579f2328'
  const files = exportContent(acquire('../../LoreOfOrion', pin))
  const { navigation, source } = manifest(files)
  assert.deepEqual(source, { revision: pin, modified: false, mode: 'pinned' })
  const nodes = [...navigation]
  for (const node of nodes) if (node.folder) nodes.push(...node.folder.children)
  assert.equal(navigation.length, 5)
  assert.equal(nodes.filter(n => n.folder).length, 6)
  assert.equal(nodes.filter(n => n.document?.status === 'empty').length, 9)
  const readable = nodes.filter(n => n.document?.status === 'available')
  assert.equal(readable.length, 11)
  assert.ok(readable.some(n => n.document.path === 'Notes/Story of Lomissum.md'))
  assert.equal(readable.find(n => n.title === 'Propiti').folder.children.length, 3)
  for (const n of readable) assert.equal(JSON.parse(files.get(n.document.file)).id, n.id)
  const output = [...files.values()].join('')
  assert.doesNotMatch(output, /\.obsidian/)
  assert.equal(output.match(/<table>/g).length, 4)
})
