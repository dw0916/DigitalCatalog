import { defineConfig } from 'vite'
import pages from '@hono/vite-cloudflare-pages'

export default defineConfig({
  plugins: [
    pages({
      entry: 'src/index-v2.tsx',  // Use the enhanced version
    }),
  ],
  build: {
    outDir: 'dist',
    rollupOptions: {
      external: [],
    }
  },
  resolve: {
    alias: {
      '@': '/src'
    }
  }
})