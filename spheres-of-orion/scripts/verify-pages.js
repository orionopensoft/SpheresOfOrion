import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { createContent } from '../src/content.js'

const base = '/SpheresOfOrion/'
const read = path => readFileSync(join('dist', path), 'utf8')
const html = read('index.html')
const assets = [...html.matchAll(/(?:src|href)="([^"]+)"/g)]
  .map(match => match[1]).filter(path => path.includes('/assets/'))
for (const suffix of ['.js', '.css']) {
  assert(assets.some(path => path.endsWith(suffix)), 'Missing entry asset ' + suffix)
}
for (const path of assets) {
  assert(path.startsWith(base + 'assets/'), 'Incorrect Pages base for ' + path)
  assert(statSync(join('dist', path.slice(base.length))).isFile())
}

const manifest = JSON.parse(read('content/manifest.json'))
const library = createContent(manifest)
const revision = process.env.LORE_REVISION ?? readFileSync('lore-revision.txt', 'utf8').trim()
assert.match(revision, /^[a-f0-9]{40}$/)
assert.equal(library.getSourceRevision(), revision, 'Unexpected lore revision')
assert.equal(manifest.source.mode, 'pinned')
assert.equal(manifest.source.modified, false)
const expected = new Set(['content/manifest.json'])
for (const node of library.listDocuments()) {
  if (node.document.status === 'empty') continue
  const path = 'content/' + node.document.file
  const data = JSON.parse(read(path))
  assert.equal(data.id, node.id)
  assert(typeof data.html === 'string' && data.html.trim(), 'Missing HTML for ' + node.id)
  expected.add(path)
}
assert(expected.size > 1, 'No readable documents')
for (const entry of readdirSync('dist', { recursive: true, withFileTypes: true })) {
  const path = relative('dist', join(entry.parentPath, entry.name)).split(sep).join('/')
  assert(!entry.isSymbolicLink() && !entry.name.startsWith('.'), 'Unsafe public path ' + path)
  if (entry.isFile() && path.startsWith('content/')) {
    assert(expected.has(path), 'Unreferenced content file ' + path)
  }
}
console.log('Verified Pages assets and %d readable documents at %s', expected.size - 1, revision)
