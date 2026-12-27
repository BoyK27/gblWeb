import fs from 'node:fs'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

const DEFAULT_SITE_URL = 'https://gbltech.gbl-store.com'

const STATIC_CRAWLER_FILES = {
  '/robots.txt': 'text/plain; charset=utf-8',
  '/sitemap.xml': 'application/xml; charset=utf-8',
  '/llms.txt': 'text/plain; charset=utf-8',
}

function siteMetadataUrlPlugin(siteUrl) {
  const needsRewrite = siteUrl !== DEFAULT_SITE_URL
  const rewrite = (content) => content.replaceAll(DEFAULT_SITE_URL, siteUrl)

  return {
    name: 'site-metadata-url',
    transformIndexHtml(html) {
      return needsRewrite ? rewrite(html) : html
    },
    configureServer(server) {
      if (!needsRewrite) return
      server.middlewares.use((req, res, next) => {
        const pathname = req.url?.split('?')[0]
        const contentType = pathname ? STATIC_CRAWLER_FILES[pathname] : null
        if (!contentType) return next()

        const filePath = path.resolve(
          server.config.publicDir,
          pathname.slice(1),
        )
        if (!fs.existsSync(filePath)) return next()

        res.setHeader('Content-Type', contentType)
        res.end(rewrite(fs.readFileSync(filePath, 'utf8')))
        return undefined
      })
    },
    writeBundle(outputOptions) {
      if (!needsRewrite) return
      const outDir = outputOptions.dir || 'dist'
      for (const rel of Object.keys(STATIC_CRAWLER_FILES)) {
        const filePath = path.resolve(outDir, rel.slice(1))
        if (fs.existsSync(filePath)) {
          fs.writeFileSync(filePath, rewrite(fs.readFileSync(filePath, 'utf8')))
        }
      }
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const clientEnv = loadEnv(mode, '.', 'VITE_')
  const serverEnv = loadEnv(mode, '../server', 'PORT')
  const serverPort = serverEnv.PORT || '3000'
  const apiTarget =
    clientEnv.VITE_API_PROXY_TARGET || `http://localhost:${serverPort}`
  const siteUrl = (clientEnv.VITE_SITE_URL || DEFAULT_SITE_URL).replace(
    /\/+$/,
    '',
  )

  const proxyConfig = {
    '/info': {
      target: apiTarget,
      changeOrigin: true,
    },
  }

  return {
    devtools: {
      // Remove this `apply` property to enable devtools for build as well
      apply: 'serve',
    },
    plugins: [react(), siteMetadataUrlPlugin(siteUrl)],
    server: {
      proxy: proxyConfig,
    },
    preview: {
      proxy: proxyConfig,
    },
  }
})
