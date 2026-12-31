import assert from 'node:assert/strict'
import test from 'node:test'
import { ContentError, validateNavigation } from './content.js'

const node = { id: 'fixture', parentId: null, title: 'Fixture' }
const document = { status: 'available', file: 'documents/fixture.json' }

test('paired folders and documents retain empty descendants', () => {
  const child = { id: 'fixture/child', parentId: node.id, title: 'Child', document: { status: 'empty' } }
  const navigation = [{ ...node, document, folder: { children: [child] } }]
  assert.deepEqual(validateNavigation(navigation), navigation)
  assert.deepEqual(validateNavigation([]), [])
})

test('navigation rejects duplicate IDs, invalid parents and malformed folders', () => {
  const entry = { ...node, document }
  assert.throws(() => validateNavigation([entry, entry]), ContentError)
  assert.throws(() => validateNavigation([{ ...entry, parentId: 'missing' }]), ContentError)
  assert.throws(() => validateNavigation([{ ...node, folder: {} }]), ContentError)
})

test('document requests must stay within the generated documents directory', () => {
  for (const file of ['../private.json', 'https://example.org/data.json', 'documents/../data.json',
    'documents/%2e%2e%2fdata.json', 'documents/data.json?query']) {
    assert.throws(() => validateNavigation([{ ...node, document: { ...document, file } }]), ContentError)
  }
})
