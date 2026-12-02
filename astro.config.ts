import { defineConfig } from 'astro/config'
import tailwindcss from '@tailwindcss/vite'

// SITE_URL: absolute origin of the deployed site. Unset is fine for local work (see docs/deploy.md).
const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {}
const site = env.SITE_URL || undefined

export default defineConfig({
  ...(site ? { site } : {}),
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  i18n: {
    locales: ['en', 'kk', 'ru'],
    defaultLocale: 'en',
    routing: { prefixDefaultLocale: true, redirectToDefaultLocale: false },
  },
  devToolbar: { enabled: false },
  vite: { plugins: [tailwindcss()] },
})
