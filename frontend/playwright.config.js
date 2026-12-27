import { defineConfig } from '@playwright/test'
import { loadEnv } from 'vite'

const env = loadEnv('test', process.cwd())
export default defineConfig({
  testDir: 'e2e',
  workers: 1,
  timeout: 60000,
  expect: { timeout: 15000 },
  metadata: { licensed: Boolean(env.VITE_REALGRID_LICENSE?.trim()) },
  use: { baseURL: 'http://localhost:5174', channel: 'chrome', actionTimeout: 10000 },
  globalSetup: './e2e/setup.js',
})
