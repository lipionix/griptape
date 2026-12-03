// Screenshots of the running site for agents. Not a test. Rules: docs/look.md.
import { mkdirSync } from 'node:fs'
import { chromium } from '@playwright/test'
import { locales } from '../src/i18n/locales.ts'
import { chromeLaunch } from './chrome.mjs'

const TIERS = ['static', 'lite', 'full']
const noise = /swiftshader|software webgl|gpu stall|crbug\.com|GL_CLOSE_PATH/i

function flag(argv, i) {
  const v = argv[i + 1]
  if (!v || v.startsWith('--')) throw new Error(`${argv[i]} needs a value`)
  return v
}

function parse(argv) {
  const opt = {
    base: 'http://localhost:4321',
    out: 'scratch/look',
    fullPage: false,
    wait: null,
    locale: null,
    width: null,
    tier: null,
    url: null,
  }
  const rest = []
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--') continue
    else if (a === '--base') opt.base = flag(argv, i++)
    else if (a === '--out') opt.out = flag(argv, i++)
    else if (a === '--locale') opt.locale = flag(argv, i++).split(',')
    else if (a === '--width') opt.width = flag(argv, i++).split(',').map(Number)
    else if (a === '--tier') opt.tier = flag(argv, i++).split(',')
    else if (a === '--wait') {
      const n = Number(flag(argv, i++))
      if (!Number.isFinite(n) || n < 0) throw new Error('--wait needs milliseconds')
      opt.wait = n
    } else if (a === '--full-page') opt.fullPage = true
    else if (a === '--help') opt.help = true
    else if (a.startsWith('--')) throw new Error(`unknown flag ${a}`)
    else rest.push(a)
  }
  if (rest.length > 1) throw new Error('pass one url')
  opt.url = rest[0] ?? null
  if (opt.url && !opt.url.startsWith('/') && !opt.url.includes('://'))
    throw new Error('url must be a path (/en/) or absolute')
  if (opt.width?.some((w) => !Number.isFinite(w) || w < 200)) throw new Error('--width needs px numbers')
  return opt
}

function heightFor(width) {
  if (width <= 430) return 844
  if (width <= 800) return 1024
  return 900
}

function withIntro(url) {
  if (!url.searchParams.has('intro')) url.searchParams.set('intro', '0')
  return url
}

function known(name, value, allowed) {
  if (!allowed.includes(value)) throw new Error(`unknown ${name} ${value}`)
}

function shots(opt) {
  for (const tier of opt.tier ?? []) known('tier', tier, TIERS)
  if (opt.url) {
    if (opt.locale) throw new Error('--locale does not apply to a path; put the locale in the path')
    if (opt.tier && opt.tier.length !== 1) throw new Error('--tier takes one value with a path')
    const url = withIntro(new URL(opt.url, opt.base))
    if (opt.tier) {
      const want = opt.tier[0]
      const has = url.searchParams.get('tier')
      if (has && has !== want) throw new Error(`url already has tier=${has}`)
      if (!has) url.searchParams.set('tier', want)
    }
    return (opt.width ?? [1440]).map((width) => ({ url, width, file: fileFromUrl(url, width) }))
  }
  const picked = opt.locale ?? [...locales]
  for (const locale of picked) known('locale', locale, locales)
  const widths = opt.width ?? [1440, 390]
  const tiers = opt.tier ?? ['full']
  const list = []
  for (const tier of tiers)
    for (const locale of picked) for (const width of widths) list.push(shot(opt.base, locale, width, tier))
  if (opt.tier == null && opt.locale == null && opt.width == null) list.push(shot(opt.base, 'en', 1440, 'static'))
  return list
}

function shot(base, locale, width, tier) {
  const url = withIntro(new URL(`/${locale}/`, base))
  url.searchParams.set('tier', tier)
  return { url, width, file: `${locale}-${width}-${tier}.png` }
}

function fileFromUrl(url, width) {
  const path = url.pathname.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'page'
  const tier = url.searchParams.get('tier') ?? 'auto'
  const hash = url.hash ? url.hash.slice(1).replace(/[^a-z0-9]+/gi, '') : ''
  return `${[path, hash, width, tier].filter(Boolean).join('-')}.png`
}

async function assertUp(base) {
  const origin = new URL(base).origin
  try {
    const res = await fetch(origin, { signal: AbortSignal.timeout(1500) })
    if (res.status >= 500) throw new Error(String(res.status))
  } catch {
    console.error(`no server at ${origin}. Start it with \`pnpm dev\`, or pass --base.`)
    process.exit(1)
  }
}

const help = `pnpm look
  en/kk/ru at 1440 and 390 (tier=full), plus en at 1440 tier=static. PNGs in scratch/look/.
  Rules: docs/look.md
pnpm look -- --locale en --width 1440 --tier full,static
pnpm look -- /kk/#hero
  --base URL    default http://localhost:4321 (must already be running)
  --out DIR     default scratch/look
  --locale a,b  from src/i18n/locales.ts; not with a path
  --width px    default 1440,390 (one path: 1440)
  --tier a,b    static, lite or full; one value with a path
  --full-page   capture the scrolled page
  --wait MS     pause after the field is ready (default 1600, static 400)`

let opt
let jobs
try {
  opt = parse(process.argv.slice(2))
  if (opt.help) {
    console.log(help)
    process.exit(0)
  }
  jobs = shots(opt)
} catch (err) {
  console.error(err instanceof Error ? err.message : err)
  process.exit(1)
}
await assertUp(opt.base)
mkdirSync(opt.out, { recursive: true })

const browser = await chromium.launch({ ...chromeLaunch, headless: true })
const notes = []
try {
  for (const job of jobs) {
    const page = await browser.newPage({
      viewport: { width: job.width, height: heightFor(job.width) },
      deviceScaleFactor: 1,
    })
    page.on('pageerror', (e) => notes.push(`${job.file} pageerror: ${e}`))
    page.on('console', (m) => {
      if (m.type() === 'error' && !noise.test(m.text())) notes.push(`${job.file} console: ${m.text()}`)
    })
    await page.goto(job.url.href, { waitUntil: 'domcontentloaded' })
    const tier = job.url.searchParams.get('tier')
    const ready = tier === 'static' ? 'html[data-tier="static"]' : 'html[data-field="on"]'
    await page.waitForSelector(ready, { timeout: 8000 })
    await page.waitForTimeout(opt.wait ?? (tier === 'static' ? 400 : 1600))
    const path = `${opt.out}/${job.file}`
    await page.screenshot({ path, fullPage: opt.fullPage })
    console.log(path)
    await page.close()
  }
} finally {
  await browser.close()
}
for (const n of notes) console.error(n)
if (notes.length) process.exit(1)
