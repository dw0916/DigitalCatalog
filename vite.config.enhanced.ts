import { defineConfig } from 'vite'
import devServer from '@hono/vite-dev-server'

export default defineConfig({
  server: {
    port: 3000,
  },
  plugins: [
    devServer({
      entry: 'src/index-v2.tsx',
    }),
  ],
  build: {
    lib: {
      entry: './src/index-v2.tsx',
      formats: ['es'],
      fileName: '_worker',
    },
    rollupOptions: {
      external: ['hono', 'hono/cors', 'hono/cloudflare-workers'],
      output: {
        dir: 'dist',
        format: 'es',
      },
    },
    minify: false,
    sourcemap: false,
  },
})