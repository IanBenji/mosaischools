import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { dimensions } from './scripts/images.mjs'

export default defineConfig(async () => ({
  plugins: [react()],
  server: {
    fs: { deny: ['.env', '.env.*', '**/.dev.vars*', '**/.wrangler/**', '*.{crt,pem}', '**/.git/**'] },
    proxy: {
      '/api/admin/': {
        target: 'http://127.0.0.1:8788',
        configure(proxy) {
          proxy.on('proxyReq', (out, req) => out.setHeader('X-Mosai-Dev-Host', req.headers.host))
        },
      },
      '/api/files/': 'http://127.0.0.1:8788',
      '/api/updates': 'http://127.0.0.1:8788',
    },
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          // Avoid a request per icon and tiny shared component on slower connections.
          groups: [
            { name: 'icons', test: /lucide-react/ },
            { name: 'shared', test: /[\\/]src[\\/]/, minShareCount: 2 },
          ],
        },
      },
    },
  },
  define: { 'import.meta.env.IMAGE_DIMENSIONS': JSON.stringify(await dimensions()) },
}))
