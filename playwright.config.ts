import { defineConfig } from '@playwright/test'

const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {}

// Smoke only (docs/testing.md). Uses the system Chrome; no browser downloads.
export default defineConfig({
  testDir: 'tests',
  timeout: 30_000,
  fullyParallel: true,
  reporter: 'line',
  use: {
    baseURL: 'http://localhost:4329',
    channel: env.PW_CHANNEL ?? 'chrome',
    launchOptions: { args: ['--enable-unsafe-swiftshader'] },
  },
  webServer: {
    command: 'pnpm build && node scripts/serve-dist.mjs 4329',
    url: 'http://localhost:4329/en/',
    reuseExistingServer: false,
    timeout: 120_000,
  },
})
