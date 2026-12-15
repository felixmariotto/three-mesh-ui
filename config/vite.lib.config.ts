import path from 'node:path'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'

const rootDir = fileURLToPath(new URL('..', import.meta.url))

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
      entry: {
        'three-mesh-ui': path.resolve(rootDir, 'src/three-mesh-ui.ts'),
        keyboard: path.resolve(rootDir, 'src/keyboard/index.ts'),
      },
      formats: ['es'],
      fileName: (_format, entryName) => `${entryName}.js`,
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
