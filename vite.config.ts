import { defineConfig, type Plugin } from 'vite'
import type { Component } from 'vue'
import { createSSRApp } from 'vue'
import { renderToString } from '@vue/server-renderer'
import vue from '@vitejs/plugin-vue'
import templateCompilerOptions from '@tresjs/core/template-compiler-options'
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import uikitPackage from 'uikit/package.json' with { type: 'json' }
import { buildPages, buildSitemap } from './scripts/build-pages.ts'

function sitePages(pages: ReturnType<typeof buildPages>): Plugin {
  const sitemap = buildSitemap(pages)
  return {
    name: 'site-pages',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap })
      this.emitFile({
        type: 'asset',
        fileName: 'LICENSE.txt',
        source: readFileSync(resolve(import.meta.dirname, 'LICENSE')),
      })
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = (req.url ?? '/').split('?')[0] ?? '/'
        if (url === '/sitemap.xml') {
          res.setHeader('Content-Type', 'application/xml; charset=utf-8')
          res.end(sitemap)
          return
        }
        const page = pages.find(
          (p) => (p.route.replace(/\/+$/, '') || '/') === (url.replace(/\/+$/, '') || '/'),
        )
        if (!page) {
          next()
          return
        }
        try {
          const mod = await server.ssrLoadModule(page.module)
          res.setHeader('Content-Type', 'text/html')
          res.end(
            `<!doctype html>\n${await renderToString(createSSRApp(mod.default as Component, page.props))}\n`,
          )
        } catch (err) {
          server.ssrFixStacktrace(err as Error)
          next(err)
        }
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const review = mode === 'review'
  const pages = buildPages()
  const pageDir = review ? 'pages/review' : 'pages'
  const dist = resolve(import.meta.dirname, review ? 'dist-review' : 'dist')
  return {
    root: resolve(import.meta.dirname),
    publicDir: resolve(import.meta.dirname, 'public'),
    appType: 'mpa',
    resolve: {
      alias: {
        'uikit-util': resolve(import.meta.dirname, 'node_modules/uikit/src/js/util/index.js'),
      },
    },
    optimizeDeps: { exclude: ['uikit'] },
    plugins: [
      {
        name: 'uikit-slider-build-constants',
        resolveId(id) {
          if (id === 'virtual:version' || id === 'virtual:log') return '\0' + id
        },
        load(id) {
          if (id === '\0virtual:version')
            return 'export default ' + JSON.stringify(uikitPackage.version)
          if (id === '\0virtual:log') return 'export default false'
        },
      },
      vue(templateCompilerOptions),
      sitePages(pages),
      {
        name: 'flatten-html',
        enforce: 'post',
        closeBundle() {
          const nested = resolve(dist, pageDir)
          if (!existsSync(nested)) return
          for (const file of readdirSync(nested, { recursive: true })) {
            const rel = String(file)
            if (!rel.endsWith('.html')) continue
            const from = resolve(nested, rel)
            const to = resolve(dist, rel)
            mkdirSync(dirname(to), { recursive: true })
            renameSync(from, to)
          }
          rmSync(nested, { recursive: true })
        },
      },
      {
        name: 'async-page-css',
        transformIndexHtml: {
          order: 'post',
          handler(html) {
            return html.replace(
              /<link rel="stylesheet" crossorigin href="(\/assets\/[^"]+\.css)">/g,
              (_match, href) =>
                `<link rel="preload" href="${href}" as="style" />\n    ` +
                `<link rel="stylesheet" href="${href}" media="print" onload="this.media='all'" />\n` +
                `<noscript><link rel="stylesheet" href="${href}"></noscript>`,
            )
          },
        },
      },
    ],
    build: {
      outDir: dist,
      emptyOutDir: true,
      rollupOptions: {
        // Tres 5.9 registers a frame sampler and walks the scene for its devtools.
        treeshake: { manualPureFunctions: ['registerTresDevtools'] },
        input: Object.fromEntries(
          pages.map((page) => [page.name, resolve(import.meta.dirname, pageDir, page.out)]),
        ),
      },
    },
  }
})
