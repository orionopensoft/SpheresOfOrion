import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

export function scanLocal(root, folder = '', entries = []) {
  for (const item of readdirSync(join(root, folder), { withFileTypes: true })) {
    if (item.name === '.git' || item.name === '.obsidian' || (!folder && item.name === '.github')) continue
    const path = folder ? folder + '/' + item.name : item.name
    if (item.isSymbolicLink()) throw new Error('Unsupported symbolic link: ' + path)
    if (item.isDirectory()) {
      entries.push({ path })
      scanLocal(root, path, entries)
    } else if (/\.md$/i.test(path) && item.isFile()) {
      entries.push({ path, bytes: readFileSync(join(root, path)) })
    }
  }
  return entries
}

export function acquire(root, pin) {
  function git(...args) {
    return execFileSync(process.env.GIT_EXE || 'git', ['--no-optional-locks', ...args],
      { cwd: root, maxBuffer: 32 * 1024 * 1024 })
  }
  if (git('rev-parse', '--show-prefix').toString().trim()) {
    throw new Error('Lore source must be the repository root')
  }
  if (pin === undefined) {
    const revision = git('rev-parse', 'HEAD').toString().trim()
    const modified = git('status', '--porcelain', '--untracked-files=all',
      '--', '.', ':(exclude,glob)**/.obsidian/**', ':(exclude,top).github').length > 0
    return { revision, modified, mode: 'local', entries: scanLocal(root) }
  }
  if (!/^[a-f0-9]{40}$/.test(pin) || git('cat-file', '-t', pin).toString().trim() !== 'commit') {
    throw new Error('Expected a full LoreOfOrion commit SHA available locally')
  }
  const entries = []
  const tree = git('ls-tree', '-rtz', pin).toString().split('\0')
  for (const row of tree) {
    if (!row) continue
    const [mode, type, hash] = row.slice(0, row.indexOf('\t')).split(' ')
    const path = row.slice(row.indexOf('\t') + 1)
    if (path.split('/').includes('.obsidian') || path === '.github' || path.startsWith('.github/')) continue
    if (type === 'tree') entries.push({ path })
    else if (type !== 'blob' || mode === '120000') throw new Error('Unsupported entry: ' + path)
    else if (/\.md$/i.test(path)) entries.push({ path, bytes: git('cat-file', 'blob', hash) })
  }
  return { revision: pin, modified: false, mode: 'pinned', entries }
}
