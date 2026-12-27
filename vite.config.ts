import fs from 'node:fs'
import { fileURLToPath, URL } from 'node:url'
import basicSsl from '@vitejs/plugin-basic-ssl'
import { defineConfig } from 'vitest/config'
import { examplesPagesPlugin } from './config/vite-plugin-examples'
import packageJson from './package.json'

const tsEntry = fileURLToPath(new URL('./src/three-vr-ui.ts', import.meta.url))
const jsEntry = fileURLToPath(new URL('./src/three-mesh-ui.js', import.meta.url))
const libEntry = fs.existsSync(tsEntry) ? tsEntry : jsEntry

export default defineConfig({
  base: './',
  plugins: [
    examplesPagesPlugin(),
    ...(process.env.VITEST ? [] : [basicSsl()]),
  ],
  server: {
    host: true,
  },
  define: {
    __APP_VERSION__: JSON.stringify(packageJson.version),
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      'three-vr-ui/keyboard': fileURLToPath(
        new URL('./src/keyboard/index.ts', import.meta.url),
      ),
      'three-vr-ui': libEntry,
      'three-mesh-ui/keyboard': fileURLToPath(
        new URL('./src/keyboard/index.ts', import.meta.url),
      ),
      'three-mesh-ui': libEntry,
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    chunkSizeWarningLimit: 700,
    minify: 'terser',
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) {
            return 'three'
          }

          return undefined
        },
      },
    },
    terserOptions: {
      compress: {
        drop_console: true,
      },
      format: {
        comments: /@license/i,
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.test.ts'],
  },
})
