import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const target = (env.VITE_API_URL || 'http://127.0.0.1:8000')
    .replace(/\/+$/, '')
    .replace(/\/jobs$/i, '')

  return {
    plugins: [react(), tailwindcss()],
    server: {
      proxy: {
        '/jobs': { target, changeOrigin: true },
      },
    },
  }
})
