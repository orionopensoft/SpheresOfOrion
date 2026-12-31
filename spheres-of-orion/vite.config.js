import { fileURLToPath } from 'node:url'
import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import { acquire } from './scripts/content/source.js'
import { exportContent } from './scripts/content/export.js'

const root = fileURLToPath(new URL('../../LoreOfOrion/', import.meta.url))
const baseline = readFileSync(new URL('./lore-revision.txt', import.meta.url), 'utf8').trim()

function snapshot(pin) {
  try {
    return exportContent(acquire(root, pin))
  } catch (error) {
    throw new Error('Lore export failed. Check sibling LoreOfOrion checkout and Git access. ' + error.message, { cause: error })
  }
}

export default defineConfig({
  plugins: [{
    name: 'orion-content',
    configureServer(server) {
      const files = snapshot()
      server.middlewares.use(server.config.base + 'content', (req, res) => {
        const file = files.get(req.url.split('?')[0].slice(1))
        res.setHeader('Content-Type', 'application/json')
        res.statusCode = file ? 200 : 404
        res.end(file ?? '{"error":"Missing content"}')
      })
    },
    generateBundle() {
      const files = snapshot(process.env.LORE_REVISION ?? baseline)
      for (const [name, source] of files) {
        this.emitFile({ type: 'asset', fileName: 'content/' + name, source })
      }
    },
  }],
})
