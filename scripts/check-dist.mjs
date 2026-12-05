// Build-output gate (run after `astro build`). Generic: never add per-block checks here.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'

import { locales as LOCALES } from '../src/i18n/locales.ts'

const DIST = 'dist'
const JS_INITIAL_BUDGET = 25 * 1024 // gz, entry JS referenced directly in HTML
const JS_LAZY_BUDGET = 45 * 1024 // gz, lazy non-3D JS chunks (field, sound, effects)
const JS_3D_BUDGET = 180 * 1024 // gz, three.js shelf chunk(s), loaded only near a shelf (D-34)
const FONT_BUDGET = 120 * 1024
const errors = []
const warnings = []
const walk = (d) =>
  readdirSync(d).flatMap((f) => {
    const p = join(d, f)
    return statSync(p).isDirectory() ? walk(p) : [p]
  })
const files = walk(DIST)
const read = (p) => readFileSync(p, 'utf8')

// block ids from the registry
const registry = read('src/blocks/index.ts')
const blockIds = [...registry.matchAll(/^import \w+ from '\.\/([\w-]+)\/block'/gm)].map((m) => m[1])
if (!blockIds.length) errors.push('no blocks found in src/blocks/index.ts')
// the registry must use exactly: `import <name> from './<id>/block'` + one array entry per import
const entries = (registry.match(/export const blocks[^=]*=\s*\[([^\]]*)\]/)?.[1] ?? '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)
if (entries.length !== blockIds.length)
  errors.push(
    `registry: ${entries.length} array entries vs ${blockIds.length} block imports (use the import form in docs/blocks.md)`,
  )
for (const id of blockIds) {
  if (!/^[a-z][a-z0-9_]*$/.test(id)) errors.push(`block id "${id}": must be snake_case [a-z][a-z0-9_]*`)
  const def = existsSync(`src/blocks/${id}/block.ts`) ? read(`src/blocks/${id}/block.ts`) : ''
  if (!new RegExp(`id:\\s*'${id}'`).test(def))
    errors.push(`src/blocks/${id}/block.ts: id must equal the folder name "${id}"`)
}

for (const p of ['index.html', '404.html']) if (!existsSync(join(DIST, p))) errors.push(`missing ${p}`)

const site = process.env.SITE_URL?.trim() || ''
const parsedSite = site ? new URL(site) : undefined
const rawBase = process.env.BASE_PATH?.trim() || (parsedSite && parsedSite.pathname !== '/' ? parsedSite.pathname : '/')
const base = rawBase === '/' ? '' : `/${rawBase.replace(/^\/+|\/+$/g, '')}`

for (const l of LOCALES) {
  const file = join(DIST, l, 'index.html')
  if (!existsSync(file)) {
    errors.push(`missing ${file}`)
    continue
  }
  const html = read(file)
  if (!new RegExp(`<html[^>]*\\blang="${l}"`).test(html)) errors.push(`${file}: <html lang="${l}"> missing`)
  if (!/<meta charset="utf-8"/i.test(html)) errors.push(`${file}: no utf-8 meta`)
  const h1 = (html.match(/<h1[\s>]/g) || []).length
  if (h1 !== 1) errors.push(`${file}: ${h1} <h1> (need exactly 1)`)
  if (!/<title>[^<]+<\/title>/.test(html)) errors.push(`${file}: empty <title>`)
  for (const id of blockIds) {
    const sec = html.match(new RegExp(`<section[^>]*\\bid="${id}"[\\s\\S]*?</section>`))
    if (!sec) errors.push(`${file}: block "${id}" not rendered`)
    else if (!/<h[12][\s>]/.test(sec[0])) errors.push(`${file}: block "${id}" has no h1/h2`)
  }
  for (const l2 of LOCALES)
    if (!html.includes(`href="${base}/${l2}/"`)) errors.push(`${file}: no link to ${base}/${l2}/`)
}

const allowedHosts = ['www.w3.org', parsedSite?.host].filter(Boolean)
const ids = (html) => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))
let todos = 0
for (const f of files.filter((f) => /\.(html|css|js)$/.test(f))) {
  const text = read(f)
  // third-party REQUESTS are banned (privacy); outbound <a href> links are fine
  const code = f.endsWith('.html')
    ? text
        .replace(/<!--[\s\S]*?-->/g, '')
        .replace(/<a\b[^>]*>/g, '')
        .replace(/<link[^>]*rel="(?:canonical|alternate)"[^>]*>/g, '')
        .replace(/<meta\b[^>]*>/g, '') // og/twitter URLs are metadata, not requests
        .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '')
    : text.replace(/\/\*[\s\S]*?\*\//g, '') // licence comments are fine
  for (const m of code.matchAll(/https?:\/\/([a-z0-9.-]+)/gi))
    if (!allowedHosts.includes(m[1])) errors.push(`${f}: third-party request ${m[0]}`)
  if (!f.endsWith('.html')) continue
  for (const m of text.matchAll(/<a\b[^>]*\bhref="https?:[^"]*"[^>]*>/g))
    if (!/\brel="[^"]*noopener/.test(m[0]))
      errors.push(`${f}: external link without rel="noopener" (use ExtLink): ${m[0].slice(0, 80)}`)
  todos += (text.match(/TODO\(owner\)/g) || []).length
  for (const m of text.matchAll(/<img\b[^>]*>/g)) {
    if (!/\balt="[^"]/.test(m[0])) errors.push(`${f}: <img> without alt text`)
    if (!/\bwidth="/.test(m[0]) || !/\bheight="/.test(m[0]))
      errors.push(`${f}: <img> without width/height (use Figure)`)
  }
  const own = ids(text)
  for (const m of text.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const url = m[1]
    if (/^(https?:|mailto:|tel:|data:)/.test(url)) continue
    if (url.startsWith('#')) {
      if (url.length > 1 && !own.has(url.slice(1))) errors.push(`${f}: broken anchor ${url}`)
      continue
    }
    const rawPath = url.split(/[?#]/)[0]
    if (base && rawPath.startsWith('/') && rawPath !== base && !rawPath.startsWith(`${base}/`)) {
      errors.push(`${f}: link missing base "${base}": ${url}`)
      continue
    }
    const path = base && rawPath.startsWith(base) ? rawPath.slice(base.length) || '/' : rawPath
    const target = join(DIST, path.endsWith('/') ? `${path}index.html` : path)
    if (!existsSync(target)) errors.push(`${f}: broken link ${url}`)
  }
}

const gz = (list) => list.reduce((n, f) => n + gzipSync(readFileSync(f)).length, 0)
const allJs = files.filter((f) => f.endsWith('.js'))
const is3d = (f) => read(f).includes('__THREE__')
const entryHtml = existsSync(join(DIST, 'en', 'index.html')) ? read(join(DIST, 'en', 'index.html')) : ''
const entryRefs = new Set([...entryHtml.matchAll(/\/_astro\/([^"']+\.js)/g)].map((m) => m[1]))
const isInitial = (f) => entryRefs.has(f.split('/').pop())
const jsInit = gz(allJs.filter((f) => !is3d(f) && isInitial(f)))
const jsLazy = gz(allJs.filter((f) => !is3d(f) && !isInitial(f)))
const js3d = gz(allJs.filter(is3d))
const fonts = files.filter((f) => f.endsWith('.woff2')).reduce((n, f) => n + statSync(f).size, 0)
if (jsInit > JS_INITIAL_BUDGET)
  errors.push(`initial JS ${(jsInit / 1024).toFixed(1)} kB gz > ${JS_INITIAL_BUDGET / 1024} kB`)
if (jsLazy > JS_LAZY_BUDGET) errors.push(`lazy JS ${(jsLazy / 1024).toFixed(1)} kB gz > ${JS_LAZY_BUDGET / 1024} kB`)
if (js3d > JS_3D_BUDGET) errors.push(`3D JS ${(js3d / 1024).toFixed(1)} kB gz > ${JS_3D_BUDGET / 1024} kB`)
if (fonts > FONT_BUDGET) errors.push(`fonts ${(fonts / 1024).toFixed(1)} kB > ${FONT_BUDGET / 1024} kB`)

if (!site) warnings.push('SITE_URL unset: canonical/hreflang/og:url omitted (fine locally, required for release)')
if (todos) (process.env.RELEASE ? errors : warnings).push(`${todos} TODO(owner) placeholders in HTML`)

for (const w of warnings) console.warn(`warn  ${w}`)
if (errors.length) {
  for (const e of errors) console.error(`error ${e}`)
  process.exit(1)
}
console.log(
  `dist ok: ${LOCALES.length} locales, ${blockIds.length} blocks, JS ${(jsInit / 1024).toFixed(1)} init + ${(jsLazy / 1024).toFixed(1)} lazy + ${(js3d / 1024).toFixed(1)} 3D kB gz, fonts ${(fonts / 1024).toFixed(1)} kB`,
)
