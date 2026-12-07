import { defineConfig } from 'vite'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const root = import.meta.dirname

// Every page of the site. Each lives at <route>/index.html so it is served at a clean URL
// (/projects/) by both the dev server and Cloudflare's static assets.
const pages = {
  main: 'index.html',
  experience: 'experience/index.html',
  projects: 'projects/index.html',
  credentials: 'credentials/index.html',
  contact: 'contact/index.html',
  notFound: '404.html',
  components: 'components.html',
}

/**
 * Tiny HTML-partials step: `<!-- @include nav.html -->` is replaced with partials/nav.html.
 * Links pointing at the current page get aria-current="page" (the nav's active state).
 */
function partials() {
  return {
    name: 'html-partials',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const route = ctx.path.replace(/index\.html$/, '')
        return html.replace(/<!--\s*@include\s+([\w.-]+)\s*-->/g, (_, file) =>
          readFileSync(resolve(root, 'partials', file), 'utf8').replaceAll(
            `href="${route}"`,
            `href="${route}" aria-current="page"`,
          ),
        )
      },
    },
    handleHotUpdate({ file, server }) {
      if (file.includes('/partials/')) server.ws.send({ type: 'full-reload' })
    },
  }
}

/**
 * Dev parity with Cloudflare's not_found_handling = "404-page": an unknown page address gets 404.html
 * (the address bar keeps the typed path, which the 404 page reads) instead of the homepage.
 */
function notFoundPage() {
  return {
    name: 'not-found-page',
    configureServer(server) {
      return () =>
        server.middlewares.use((req, res, next) => {
          if (req.method !== 'GET' || !req.headers.accept?.includes('text/html')) return next()
          const path = decodeURIComponent(new URL(req.url, 'http://x').pathname)
          // /projects → /projects/, as Cloudflare does
          if (!path.endsWith('/') && existsSync(resolve(root, `.${path}/index.html`))) {
            res.writeHead(301, { Location: `${path}/` })
            return res.end()
          }
          const file = path.endsWith('/') ? `${path}index.html` : path
          const exists = [root, resolve(root, 'public')].some((dir) => existsSync(resolve(dir, `.${file}`)))
          if (!exists) {
            res.statusCode = 404
            req.url = '/404.html'
          }
          next()
        })
    },
  }
}

export default defineConfig({
  appType: 'mpa',
  plugins: [partials(), notFoundPage()],
  build: {
    rollupOptions: {
      input: Object.fromEntries(Object.entries(pages).map(([k, v]) => [k, resolve(root, v)])),
    },
  },
})
