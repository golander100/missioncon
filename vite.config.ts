import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:18789',
        changeOrigin: true,
        // rewrite: (path) => path.replace(/^\/api\/v1/, '') // Uncomment if your OpenClaw API doesn't use the /api/v1 prefix
      }
    }
  }
})
