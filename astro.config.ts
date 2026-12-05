import { defineConfig } from 'astro/config'
import { defaultLocale, locales } from './src/i18n/locales'

// SITE_URL: absolute origin (or origin + subpath) of the deployed site. BASE_PATH: optional subpath (e.g. /griptape).
const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {}
const rawSite = env.SITE_URL?.trim() || undefined
const parsedSite = rawSite ? new URL(rawSite) : undefined
const site = parsedSite?.origin
const rawBase = env.BASE_PATH?.trim() || (parsedSite && parsedSite.pathname !== '/' ? parsedSite.pathname : '/')
const base = rawBase === '/' ? '/' : `/${rawBase.replace(/^\/+|\/+$/g, '')}`

const glslMinifyPlugin = {
  name: 'griptape-glsl-minify',
  transform(code: string, id: string) {
    if (!/\/src\/gl\/(sim|display|tape|shaders|hand|stamp)\.ts$/.test(id)) return
    return code.replace(/`[\s\S]*?`/g, (tpl) =>
      /\b(void main|float |vec[234] |uniform )\b/.test(tpl)
        ? tpl
            .replace(/\/\*[\s\S]*?\*\//g, '')
            .replace(/\/\/[^\n]*/g, '')
            .split('\n')
            .map((line) => {
              const s = line.trim().replace(/[ \t]+/g, ' ')
              if (!s || s.startsWith('#') || s.includes('${')) return s
              return s.replace(/\s*([=+\-*/<>!&|,;(){}:?])\s*/g, '$1')
            })
            .filter(Boolean)
            .join('\n')
            .replace(/([;{}])\n(?!#|`|\$\{)/g, '$1')
        : tpl,
    )
  },
}

const vitePlugins = [
  glslMinifyPlugin,
  ...(base === '/'
    ? []
    : [
        {
          name: 'griptape-base-fonts',
          transform(code: string, id: string) {
            if (!id.endsWith('src/styles/global.css')) return
            return code.replaceAll('url("/fonts/', `url("${base}/fonts/`)
          },
        },
      ]),
]

export default defineConfig({
  ...(site ? { site } : {}),
  ...(base !== '/' ? { base } : {}),
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'always' },
  i18n: {
    locales: [...locales],
    defaultLocale,
    routing: { prefixDefaultLocale: true, redirectToDefaultLocale: false },
  },
  devToolbar: { enabled: false },
  // the lazy three.js shelf chunk is ~520 kB raw / ~131 kB gz; check:dist enforces the real gz budgets (D-34)
  vite: { plugins: vitePlugins, build: { chunkSizeWarningLimit: 600 } },
})
