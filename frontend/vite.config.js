import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  optimizeDeps: { include: ['jszip','realgrid','dayjs','react-hook-form'] },
  server: { proxy: { '/api': process.env.LAB_PROXY || 'http://127.0.0.1:8080' } },
  test: { environment: 'jsdom', include: ['src/**/*.test.{js,jsx}'] },
})
