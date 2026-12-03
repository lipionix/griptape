// Photo gate (docs/media.md): sources in src/assets only, size caps, no metadata (EXIF/GPS), public/ holds no photos.
import { readdirSync, statSync } from 'node:fs'
import { extname, join } from 'node:path'
import { sharp } from './sharp.mjs'

const MAX_EDGE = 2400
const MAX_BYTES = 1.5 * 1024 * 1024
const IMG = /\.(jpe?g|png|webp|avif|gif|tiff?|heic)$/i
const PUBLIC_OK = new Set(['public/og.png', 'public/favicon.svg'])
const errors = []
const walk = (d) => {
  try {
    return readdirSync(d).flatMap((f) => {
      const p = join(d, f)
      return statSync(p).isDirectory() ? walk(p) : [p]
    })
  } catch {
    return []
  }
}

for (const f of walk('public'))
  if (IMG.test(f) && !PUBLIC_OK.has(f)) errors.push(`${f}: photos go to src/assets/<block>/ (pnpm media:add)`)
for (const f of walk('src').filter((f) => IMG.test(f))) {
  if (!f.startsWith('src/assets/')) errors.push(`${f}: images live only in src/assets/<block>/`)
  if (/[^a-z0-9./_-]/.test(f.slice('src/assets/'.length)) || /[A-Z_]/.test(f.split('/').pop()))
    errors.push(`${f}: kebab-case file names only`)
  if (/\.(heic|tiff?|gif)$/i.test(extname(f))) errors.push(`${f}: use jpg/png/webp (pnpm media:add converts)`)
  const size = statSync(f).size
  if (size > MAX_BYTES) errors.push(`${f}: ${(size / 1024).toFixed(0)} kB > ${MAX_BYTES / 1024} kB`)
  const m = await sharp(f).metadata()
  if (Math.max(m.width ?? 0, m.height ?? 0) > MAX_EDGE) errors.push(`${f}: long edge > ${MAX_EDGE} px`)
  if (m.exif || m.xmp || m.iptc)
    errors.push(`${f}: has EXIF/XMP/IPTC metadata (may hold GPS); re-add with pnpm media:add`)
}

if (errors.length) {
  for (const e of errors) console.error(`error ${e}`)
  process.exit(1)
}
console.log('media ok')
