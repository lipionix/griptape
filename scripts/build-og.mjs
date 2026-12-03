// Regenerates public/og.png (1200x630) from our own hero + field: `pnpm build && pnpm og`. Commit the PNG.
import { spawn } from 'node:child_process'
import { chromium } from '@playwright/test'

const port = 4331
const server = spawn('node', ['scripts/serve-dist.mjs', String(port)], { stdio: 'ignore' })
await new Promise((r) => setTimeout(r, 600))
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
  await page.goto(`http://localhost:${port}/en/?tier=full&intro=0`)
  // name + field only: hide chrome and placeholder copy
  await page.addStyleTag({ content: '.hud,.copy,.strip,.site-foot,.skip{visibility:hidden!important}' })
  await page.waitForTimeout(3000)
  await page.screenshot({ path: 'public/og.png' })
  console.log('og: public/og.png 1200x630')
} finally {
  await browser.close()
  server.kill()
}
