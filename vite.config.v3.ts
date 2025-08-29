import { defineConfig } from 'vite'
import build from '@hono/vite-build/cloudflare-pages'

export default defineConfig({
  plugins: [
    build({
      entry: 'src/index-v3-images.tsx'
    })
  ],
  build: {
    outDir: 'dist'
  }
})