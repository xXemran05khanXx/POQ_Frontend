import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  // The proxy avoids CORS in development. Set API_URL in .env (or .env.local).
  const { API_URL = 'http://localhost:8000' } = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react()],
    server: { proxy: { '/api': API_URL } },
  }
})
