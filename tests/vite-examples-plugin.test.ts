import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { EXAMPLES_PAGES } from '../config/examples-pages'
import {
  examplesPagesPlugin,
  renderExamplePageHtml,
  renderIndexHtml,
} from '../config/vite-plugin-examples'

const repoRoot = path.resolve(import.meta.dirname, '..')

describe('Vite examples pages catalog and plugin', () => {
  it('references existing example entrypoints on disk for all 23 demos', () => {
    expect(EXAMPLES_PAGES.length).toBe(23)

    for (const [id, title] of EXAMPLES_PAGES) {
      const scriptPath = path.resolve(repoRoot, 'examples', `${id}.js`)

      expect(title.length).toBeGreaterThan(0)
      expect(fs.existsSync(scriptPath)).toBe(true)
    }
  })

  it('renders menu items in index.html and module scripts in example pages', () => {
    const indexHtml = renderIndexHtml('<ul><!-- EXAMPLES_LIST --></ul>', [
      ['basic_setup', 'basic setup'],
      ['keyboard', 'keyboard'],
    ])

    expect(indexHtml).toContain('<li title="basic_setup">basic setup</li>')
    expect(indexHtml).toContain('<li title="keyboard">keyboard</li>')

    const pageHtml = renderExamplePageHtml(
      '<title><!-- EXAMPLE_TITLE --></title><body><!-- EXAMPLE_SCRIPT --></body>',
      'basic_setup',
    )

    expect(pageHtml).toContain('<title>basic_setup</title>')
    expect(pageHtml).toContain(
      '<script type="module" src="/examples/basic_setup.js"></script>',
    )
  })

  it('resolves and loads virtual HTML entries while ignoring unknown pages', () => {
    const plugin = examplesPagesPlugin()
    const resolveId = plugin.resolveId as (source: string) => string | null
    const load = plugin.load as (id: string) => string | null

    if (typeof plugin.configResolved === 'function') {
      plugin.configResolved({ root: repoRoot } as never)
    }

    const resolvedIndex = resolveId('index.html')
    const resolvedBasic = resolveId('basic_setup.html')
    const resolvedUnknown = resolveId('non_existent_demo.html')
    const resolvedHtmlProxy = resolveId(
      'index.html?html-proxy&inline-css&index=0.css',
    )

    expect(resolvedIndex).toBe(path.resolve(repoRoot, 'index.html'))
    expect(resolvedBasic).toBe(path.resolve(repoRoot, 'basic_setup.html'))
    expect(resolvedUnknown).toBeNull()
    expect(resolvedHtmlProxy).toBeNull()

    const indexSource = load(resolvedIndex!)
    const basicSource = load(resolvedBasic!)

    expect(indexSource).toContain('<li title="basic_setup">basic setup</li>')
    expect(basicSource).toContain(
      '<script type="module" src="/examples/basic_setup.js"></script>',
    )
  })
})
