import { defineConfig } from '@playwright/test'

// Smoke only (docs/testing.md). Uses the system Chrome; no browser downloads.
export default defineConfig({
  testDir: 'tests',
  timeout: 30_000,
  fullyParallel: true,
  reporter: 'line',
  use: {
    baseURL: 'http://localhost:4329',
    channel: process.env.PW_CHANNEL ?? 'chrome',
    launchOptions: { args: ['--enable-unsafe-swiftshader'] },
  },
  webServer: {
    command: 'pnpm build && pnpm preview --port 4329 --force',
    url: 'http://localhost:4329/en/',
    reuseExistingServer: false,
    timeout: 120_000,
  },
})
