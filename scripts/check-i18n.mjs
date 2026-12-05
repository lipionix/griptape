// i18n gate: identical keys in every locale, no empty values, no arrays, literal keys exist, translations not forgotten,
// kk native-review status (src/i18n/review.json). RELEASE=1 turns the review warnings into errors.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

import { locales as LOCALES } from '../src/i18n/locales.ts'

const RELEASE = !!process.env.RELEASE
const flat = (obj, p = '') =>
  Object.entries(obj).flatMap(([k, v]) => (typeof v === 'object' && v ? flat(v, `${p}${k}.`) : [[`${p}${k}`, v]]))
const dict = Object.fromEntries(
  LOCALES.map((l) => [l, new Map(flat(JSON.parse(readFileSync(`src/i18n/${l}.json`, 'utf8'))))]),
)
const errors = []
const warnings = []
const review = [] // forgotten translations / unreviewed kk: warnings now, errors at release
const raw = Object.fromEntries(LOCALES.map((l) => [l, JSON.parse(readFileSync(`src/i18n/${l}.json`, 'utf8'))]))
const hasArray = (v) => Array.isArray(v) || (v && typeof v === 'object' && Object.values(v).some(hasArray))
for (const l of LOCALES)
  if (hasArray(raw[l])) errors.push(`${l}.json: arrays are not allowed (lists live in src/blocks/<id>/data.ts)`)

const SAME_OK_KEYS = new Set(['site.crt', 'hero.clock_zone', 'learning.arch_btw'])
const SAME_OK_VALUES = new Set([
  'DevOps',
  'SRE',
  'GitHub',
  'Anki',
  'Omarchy Word Capture',
  '@lipionix',
  'lipionix@gmail.com',
  'github.com/lipionix',
])
const todo = (v) => String(v).includes('TODO(owner)')
const sameAsEn = (l, k, en, v) => {
  if (
    l !== 'en' &&
    !k.startsWith('lang.') &&
    !SAME_OK_KEYS.has(k) &&
    !SAME_OK_VALUES.has(v) &&
    v === en &&
    /[A-Za-z]{3,}/.test(v) &&
    !todo(v)
  )
    review.push(`${l}: "${k}" is identical to en (translate it)`)
  if (l !== 'en' && todo(v) && !todo(en)) review.push(`${l}: "${k}" is still TODO(owner) but en is filled`)
}

for (const l of LOCALES) {
  for (const [k, v] of dict[l]) {
    if (typeof v !== 'string' || !v.trim()) errors.push(`${l}.json: "${k}" is empty or not a string`)
    if (!dict.en.has(k)) errors.push(`${l}.json: extra key "${k}" (not in en.json)`)
  }
  for (const k of dict.en.keys()) if (!dict[l].has(k)) errors.push(`${l}.json: missing key "${k}"`)
  for (const [k, v] of dict[l]) sameAsEn(l, k, dict.en.get(k), v)
}

// L10n objects in data.ts files: { en: '…', kk: '…', ru: '…' } (one line or several)
for (const f of readdirSync('src/blocks', { recursive: true }).filter((f) => f.endsWith('data.ts'))) {
  const src = readFileSync(join('src/blocks', f), 'utf8')
  const str = (l, n) => `${l}:\\s*(['"\`])((?:(?!\\${n}).)*)\\${n}` // n = backreference to this quote
  for (const m of src.matchAll(new RegExp(`${str('en', 1)},\\s*${str('kk', 3)},\\s*${str('ru', 5)}`, 'g')))
    for (const [l, v] of [
      ['kk', m[4]],
      ['ru', m[6]],
    ])
      sameAsEn(l, `src/blocks/${f} en="${m[2].slice(0, 30)}"`, m[2], v)
}

// kk native review: groups (top-level keys / block ids) a native speaker has checked. Only the owner adds ids.
const groups = Object.keys(raw.en).filter((g) => g !== 'lang')
const reviewed = JSON.parse(readFileSync('src/i18n/review.json', 'utf8')).kk_reviewed
for (const g of reviewed) if (!groups.includes(g)) errors.push(`review.json: "${g}" is not a group in en.json`)
const pending = groups.filter((g) => !reviewed.includes(g))
if (pending.length) review.push(`kk needs native check: ${pending.join(', ')}`)

// literal keys in source: t('a.b'), titleKey: 'a.b', navKey: 'a.b'
const files = (d) =>
  readdirSync(d).flatMap((f) => {
    const p = join(d, f)
    return statSync(p).isDirectory() ? files(p) : /\.(astro|ts)$/.test(p) ? [p] : []
  })
const used = new Set()
for (const f of files('src')) {
  const src = readFileSync(f, 'utf8')
  for (const m of src.matchAll(/(?:\bt\(|(?:titleKey|navKey):\s*)'([a-z0-9_]+(?:\.[a-z0-9_]+)+)'/g)) {
    used.add(m[1])
    if (!dict.en.has(m[1])) errors.push(`${f}: unknown key "${m[1]}"`)
  }
}
const dynamicPrefixes = ['lang.'] // keys built at runtime, e.g. t(`lang.${l}`)
for (const k of dict.en.keys())
  if (!used.has(k) && !dynamicPrefixes.some((p) => k.startsWith(p))) warnings.push(`unused key "${k}"`)

for (const r of review) (RELEASE ? errors : warnings).push(r)
for (const w of warnings) console.warn(`warn  ${w}`)
if (errors.length) {
  for (const e of errors) console.error(`error ${e}`)
  process.exit(1)
}
console.log(`i18n ok: ${dict.en.size} keys x ${LOCALES.length} locales`)
