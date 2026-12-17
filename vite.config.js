import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { dimensions } from './scripts/images.mjs'

export default defineConfig(async () => ({
  plugins: [react()],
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