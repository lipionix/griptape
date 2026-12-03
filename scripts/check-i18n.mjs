// i18n gate: en/kk/ru have identical keys, no empty values, and every literal key used in src exists.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

import { locales as LOCALES } from '../src/i18n/locales.ts'

const flat = (obj, p = '') =>
  Object.entries(obj).flatMap(([k, v]) => (typeof v === 'object' && v ? flat(v, `${p}${k}.`) : [[`${p}${k}`, v]]))
const dict = Object.fromEntries(
  LOCALES.map((l) => [l, new Map(flat(JSON.parse(readFileSync(`src/i18n/${l}.json`, 'utf8'))))]),
)
const errors = []
const warnings = []

for (const l of LOCALES) {
  for (const [k, v] of dict[l]) {
    if (typeof v !== 'string' || !v.trim()) errors.push(`${l}.json: "${k}" is empty or not a string`)
    if (!dict.en.has(k)) errors.push(`${l}.json: extra key "${k}" (not in en.json)`)
  }
  for (const k of dict.en.keys()) if (!dict[l].has(k)) errors.push(`${l}.json: missing key "${k}"`)
}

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

for (const w of warnings) console.warn(`warn  ${w}`)
if (errors.length) {
  for (const e of errors) console.error(`error ${e}`)
  process.exit(1)
}
console.log(`i18n ok: ${dict.en.size} keys x ${LOCALES.length} locales`)
