import { mkdirSync, statSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { createServer } from 'vite'
import { createSSRApp } from 'vue'
import type { Component } from 'vue'
import { renderToString } from '@vue/server-renderer'
import { buildPages } from './build-pages.ts'
import { studyMedia } from '../src/lab-media.ts'

const root = resolve(import.meta.dirname, '..')
const review = process.argv.includes('--review')
const pages = buildPages()
// Vite can leave missing absolute URLs unchanged in built HTML.
const originals = Object.values(studyMedia).flatMap(({ poster, film, shots }) => [
  poster,
  film,
  ...shots.map((shot) => shot.src),
])
for (const path of originals) {
  const file = statSync(resolve(root, '.' + path), { throwIfNoEntry: false })
  if (!file?.isFile() || !file.size) throw new Error(`Missing Lab media: ${path}`)
}

const server = await createServer({
  root,
  mode: review ? 'review' : 'production',
  server: { middlewareMode: true, hmr: false, ws: false },
  appType: 'custom',
  logLevel: 'warn',
})

for (const page of pages) {
  const mod = await server.ssrLoadModule(page.module)
  const html = await renderToString(createSSRApp(mod.default as Component, page.props))
  const out = resolve(root, 'pages', review ? 'review' : '', page.out)
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(out, `<!doctype html>\n${html}\n`)
}

await server.close()
console.warn(`rendered ${pages.length} pages`)
