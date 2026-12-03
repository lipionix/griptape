// pnpm media:add <block> <file> [name]: copy a photo into src/assets/<block>/ cleaned for the web (docs/media.md).
// Auto-rotates, strips ALL metadata (EXIF, GPS, ICC kept as sRGB), caps the long edge, kebab-case name, prints a data.ts snippet.
import { existsSync, mkdirSync } from 'node:fs'
import { basename, extname, join } from 'node:path'
import { sharp } from './sharp.mjs'

const MAX_EDGE = 2400
const [block, file, wanted] = process.argv.slice(2)
if (!block || !file) {
  console.error('usage: pnpm media:add <block_id> <file> [name]')
  process.exit(1)
}
if (!/^[a-z][a-z0-9_]*$/.test(block)) throw new Error(`block id "${block}" must be snake_case`)
if (!existsSync(file)) throw new Error(`no such file: ${file}`)

const kebab = (s) =>
  s
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
const name = kebab(wanted ?? basename(file, extname(file))) || 'photo'
const meta = await sharp(file).metadata()
const png = meta.format === 'png' && meta.hasAlpha
const ext = png ? 'png' : 'jpg'
const dir = join('src/assets', block)
mkdirSync(dir, { recursive: true })
const out = join(dir, `${name}.${ext}`)
if (existsSync(out)) throw new Error(`${out} exists; pass another [name]`)

let img = sharp(file).rotate().resize({ width: MAX_EDGE, height: MAX_EDGE, fit: 'inside', withoutEnlargement: true })
img = png ? img.png({ compressionLevel: 9 }) : img.jpeg({ quality: 88, mozjpeg: true })
const info = await img.toFile(out) // sharp writes no metadata unless .withMetadata() is called
const id = name.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase())
console.log(`wrote ${out} (${info.width}x${info.height}, ${(info.size / 1024).toFixed(0)} kB, metadata stripped)

// src/blocks/${block}/data.ts
import ${id} from '../../assets/${block}/${name}.${ext}'
// in the item:
photo: {
  src: ${id},
  alt: { en: 'TODO(owner): what the photo shows', kk: 'TODO(owner): ...', ru: 'TODO(owner): ...' },
},`)
