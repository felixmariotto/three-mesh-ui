import fs from 'node:fs'
import path from 'node:path'
import type { Plugin, ResolvedConfig } from 'vite'
import { EXAMPLES_PAGES, type ExamplePage } from './examples-pages'

export function renderExamplesListHtml(
  pages: readonly ExamplePage[] = EXAMPLES_PAGES,
): string {
  return pages
    .map(([id, title]) => `<li title="${id}">${title}</li>`)
    .join('\n          ')
}

export function renderIndexHtml(
  templateHtml: string,
  pages: readonly ExamplePage[] = EXAMPLES_PAGES,
): string {
  return templateHtml.replace(
    '<!-- EXAMPLES_LIST -->',
    renderExamplesListHtml(pages),
  )
}

export function renderExamplePageHtml(
  templateHtml: string,
  exampleId: string,
): string {
  const scriptTag = `<script type="module" src="/examples/${exampleId}.js"></script>`

  return templateHtml
    .replace('<!-- EXAMPLE_TITLE -->', exampleId)
    .replace('<!-- EXAMPLE_SCRIPT -->', scriptTag)
}

function normalizePosix(filePath: string): string {
  return filePath.split(path.sep).join('/')
}

export function examplesPagesPlugin(): Plugin {
  const validIds = new Set(EXAMPLES_PAGES.map(([id]) => id))
  let rootDir = process.cwd()

  const getIndexTemplate = (): string => {
    const filePath = path.resolve(rootDir, 'examples/html/index.html')

    return fs.readFileSync(filePath, 'utf-8')
  }

  const getExampleTemplate = (): string => {
    const filePath = path.resolve(
      rootDir,
      'examples/html/example_template.html',
    )

    return fs.readFileSync(filePath, 'utf-8')
  }

  const resolveVirtualHtml = (fileName: string): string | null => {
    if (fileName === 'index.html') {
      return renderIndexHtml(getIndexTemplate())
    }

    if (!fileName.endsWith('.html')) {
      return null
    }

    const exampleId = fileName.slice(0, -'.html'.length)

    if (!validIds.has(exampleId)) {
      return null
    }

    return renderExamplePageHtml(getExampleTemplate(), exampleId)
  }

  return {
    name: 'three-mesh-ui-examples-pages',
    enforce: 'pre',

    config(userConfig, env) {
      if (env.command !== 'build' || userConfig.build?.lib) {
        return undefined
      }

      const baseRoot = userConfig.root
        ? path.resolve(userConfig.root)
        : process.cwd()
      const input: Record<string, string> = {
        index: path.resolve(baseRoot, 'index.html'),
      }

      for (const [id] of EXAMPLES_PAGES) {
        input[id] = path.resolve(baseRoot, `${id}.html`)
      }

      return {
        build: {
          rollupOptions: {
            input,
          },
        },
      }
    },

    configResolved(resolved: ResolvedConfig) {
      rootDir = resolved.root
    },

    resolveId(source) {
      if (source.includes('?')) {
        return null
      }

      const candidatePath = path.isAbsolute(source)
        ? source
        : path.resolve(rootDir, source)
      const rel = normalizePosix(path.relative(rootDir, candidatePath))

      if (rel === 'index.html') {
        return normalizePosix(path.resolve(rootDir, 'index.html'))
      }

      if (!rel.includes('/') && rel.endsWith('.html')) {
        const exampleId = rel.slice(0, -'.html'.length)

        if (validIds.has(exampleId)) {
          return normalizePosix(path.resolve(rootDir, rel))
        }
      }

      return null
    },

    load(id) {
      if (id.includes('?')) {
        return null
      }

      const rel = normalizePosix(path.relative(rootDir, id))

      if (rel.includes('/')) {
        return null
      }

      return resolveVirtualHtml(rel)
    },

    configureServer(server) {
      server.middlewares.use(async (...args) => {
        const [req, res, next] = args
        const rawUrl = req.url ?? '/'
        const pathname = rawUrl.split('?')[0]

        if (pathname === '/' || pathname === '/index.html') {
          const rawHtml = renderIndexHtml(getIndexTemplate())
          const transformed = await server.transformIndexHtml(
            '/index.html',
            rawHtml,
          )

          res.statusCode = 200
          res.setHeader('Content-Type', 'text/html; charset=utf-8')
          res.end(transformed)

          return
        }

        if (pathname.startsWith('/') && pathname.endsWith('.html')) {
          const fileName = pathname.slice(1)

          if (!fileName.includes('/')) {
            const rawHtml = resolveVirtualHtml(fileName)

            if (rawHtml !== null) {
              const transformed = await server.transformIndexHtml(
                pathname,
                rawHtml,
              )

              res.statusCode = 200
              res.setHeader('Content-Type', 'text/html; charset=utf-8')
              res.end(transformed)

              return
            }
          }
        }

        next()
      })
    },
  }
}
