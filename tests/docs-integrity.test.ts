import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const repoRoot = path.resolve(import.meta.dirname, '..')
const docsDir = path.join(repoRoot, 'docs')

const EXPECTED_DOCS = [
  'index.md',
  'getting-started.md',
  'layout-and-styling.md',
  'interactivity-and-states.md',
  'analog-vr-demos.md',
  'architecture-and-extensibility.md',
  'api-reference.md',
  'migrating-from-three-mesh-ui.md',
]

const EXPECTED_AGENT_FILES = [
  'llms.txt',
  'AGENTS.md',
  'skills/three-vr-ui/SKILL.md',
]

const RELATIVE_DOCS_LINK_REGEX = /\]\(\s*(?:\.\.?\/)?docs\//

const MARKDOWN_LINK_REGEX = /\[[^\]]+\]\(([^)]+)\)/g

describe('Documentation suite integrity', () => {
  it('removes legacy docs/wiki directory', () => {
    expect(fs.existsSync(path.join(docsDir, 'wiki'))).toBe(false)
  })

  it('contains non-empty README.md and all expected guides under docs/', () => {
    const readmePath = path.join(repoRoot, 'README.md')

    expect(fs.existsSync(readmePath)).toBe(true)
    expect(fs.readFileSync(readmePath, 'utf8').trim().length).toBeGreaterThan(0)

    for (const fileName of EXPECTED_DOCS) {
      const fullPath = path.join(docsDir, fileName)

      expect(fs.existsSync(fullPath)).toBe(true)
      expect(fs.readFileSync(fullPath, 'utf8').trim().length).toBeGreaterThan(0)
    }
  })

  it('contains non-empty AI agent files and keeps llms.txt free of relative docs links', () => {
    for (const relPath of EXPECTED_AGENT_FILES) {
      const fullPath = path.join(repoRoot, relPath)

      expect(fs.existsSync(fullPath), `Missing ${relPath}`).toBe(true)
      expect(fs.readFileSync(fullPath, 'utf8').trim().length).toBeGreaterThan(0)
    }

    const llmsContent = fs.readFileSync(path.join(repoRoot, 'llms.txt'), 'utf8')

    expect(
      RELATIVE_DOCS_LINK_REGEX.test(llmsContent),
      'llms.txt must use absolute GitHub URLs for docs/ links so they work inside node_modules',
    ).toBe(false)
  })

  it('resolves every relative markdown link in README.md and docs/*.md', () => {
    const filesToCheck = [
      path.join(repoRoot, 'README.md'),
      path.join(repoRoot, 'AGENTS.md'),
      path.join(repoRoot, 'skills/three-vr-ui/SKILL.md'),
      ...EXPECTED_DOCS.map((fileName) => path.join(docsDir, fileName)),
    ]

    for (const filePath of filesToCheck) {
      const content = fs.readFileSync(filePath, 'utf8')
      const baseDir = path.dirname(filePath)

      for (const match of content.matchAll(MARKDOWN_LINK_REGEX)) {
        const rawTarget = match[1].trim()

        if (
          rawTarget.startsWith('http://')
          || rawTarget.startsWith('https://')
          || rawTarget.startsWith('#')
          || rawTarget.startsWith('mailto:')
        ) {
          continue
        }

        const [targetPath] = rawTarget.split('#')
        const resolved = path.resolve(baseDir, targetPath)

        expect(
          fs.existsSync(resolved),
          `Broken link '${rawTarget}' in ${path.relative(repoRoot, filePath)}`,
        ).toBe(true)
      }
    }
  })
})
