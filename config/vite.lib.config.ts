import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'

const rootDir = fileURLToPath(new URL('..', import.meta.url))
const tsEntry = path.resolve(rootDir, 'src/three-mesh-ui.ts')
const jsEntry = path.resolve(rootDir, 'src/three-mesh-ui.js')
const libEntry = fs.existsSync(tsEntry) ? tsEntry : jsEntry

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(rootDir, 'src'),
    },
  },
  build: {
    outDir: path.resolve(rootDir, 'build'),
    emptyOutDir: true,
    sourcemap: true,
    minify: 'terser',
    lib: {
      entry: libEntry,
      formats: ['es'],
      fileName: () => 'three-mesh-ui.js',
    },
    rollupOptions: {
      external: ['three', /^three\//],
    },
    terserOptions: {
      compress: {
        pure_funcs: ['console.log'],
      },
      format: {
        comments: /@license/i,
      },
    },
  },
})
