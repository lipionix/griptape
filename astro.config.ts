import { defineConfig } from 'astro/config'
import { defaultLocale, locales } from './src/i18n/locales'

// SITE_URL: absolute origin of the deployed site. Unset is fine for local work (see docs/deploy.md).
const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {}
const site = env.SITE_URL || undefined

export default defineConfig({
  ...(site ? { site } : {}),
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  i18n: {
    locales: [...locales],
    defaultLocale,
    routing: { prefixDefaultLocale: true, redirectToDefaultLocale: false },
  },
  devToolbar: { enabled: false },
  // the lazy three.js shelf chunk is ~520 kB raw / ~131 kB gz; check:dist enforces the real gz budgets (D-34)
  vite: { build: { chunkSizeWarningLimit: 600 } },
})
