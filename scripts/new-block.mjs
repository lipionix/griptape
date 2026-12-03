// Scaffold a content block: `pnpm new:block <id> [--list]` (docs/blocks.md).
// Creates src/blocks/<id>/ (block.ts, Block.astro, data.ts with --list), appends it to the registry,
// adds <id>.title/nav(/body) to every locale JSON, then formats the touched files.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'

import { locales } from '../src/i18n/locales.ts'

const [id, flag] = process.argv.slice(2)
const list = flag === '--list'
const die = (msg) => {
  console.error(`error ${msg}`)
  process.exit(1)
}
if (!id || !/^[a-z][a-z0-9_]*$/.test(id)) die('usage: pnpm new:block <snake_case_id> [--list]')
const dir = `src/blocks/${id}`
if (existsSync(dir)) die(`${dir} already exists`)
const en = JSON.parse(readFileSync('src/i18n/en.json', 'utf8'))
if (en[id]) die(`i18n group "${id}" already exists`)

const title = id.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase())
const todo = (what) => `{ en: 'TODO(owner): ${what}', kk: 'TODO(owner): ${what}', ru: 'TODO(owner): ${what}' }`

const blockTs = `import { defineBlock } from '../types'
import Block from './Block.astro'

export default defineBlock({
  id: '${id}',
  titleKey: '${id}.title',
  navKey: '${id}.nav',
  component: Block,
})
`

const dataTs = `// Locale-independent facts + per-item text (L10n). Rules: docs/content.md.
import type { ImageMetadata } from 'astro'
import type { L10n } from '../../i18n/l10n'
import { defineItems, type Item } from '../types'

// Drop a field you do not need here AND its line in Block.astro (astro check fails otherwise).
interface Entry extends Item {
  title: L10n
  text: L10n
  year?: string
  url?: string
  image?: { src: ImageMetadata; alt: L10n }
}

export const items = defineItems<Entry>('${id}', [
  {
    id: 'first',
    title: ${todo('title')},
    text: ${todo('one or two sentences')},
    url: 'TODO(owner): https link or remove',
  },
])
`

const plainAstro = `---
import { useT } from '../../i18n'
import type { BlockProps } from '../types'

const { locale } = Astro.props as BlockProps
const t = useT(locale)
---

<div class="body" data-quiet>
  <p>{t('${id}.body')}</p>
</div>

<style>
.body {
  display: grid;
  gap: calc(var(--spacing) * 4);
  max-width: var(--measure);
}
</style>
`

const listAstro = `---
import ExtLink from '../../components/ExtLink.astro'
import Figure from '../../components/Figure.astro'
import { pick } from '../../i18n/l10n'
import type { BlockProps } from '../types'
import { items } from './data'

const { locale } = Astro.props as BlockProps
---

<ul class="list" data-quiet>
  {items.map((item) => (
    <li class="item" id={\`${id}-\${item.id}\`}>
      <h3 class="title">
        {item.url ? <ExtLink href={item.url} locale={locale}>{pick(item.title, locale)}</ExtLink> : pick(item.title, locale)}
      </h3>
      {item.year && <p class="year">{item.year}</p>}
      <p>{pick(item.text, locale)}</p>
      {item.image && <Figure src={item.image.src} alt={item.image.alt} locale={locale} />}
    </li>
  ))}
</ul>

<style>
.list {
  display: grid;
  gap: calc(var(--spacing) * 8);
  max-width: var(--measure);
}
.item {
  display: grid;
  gap: calc(var(--spacing) * 2);
}
.title {
  font-family: var(--font-mono);
  font-size: var(--text-lead);
  font-weight: 500;
}
.year {
  font-size: var(--text-micro);
  color: var(--color-ink-3);
}
</style>
`

mkdirSync(dir)
writeFileSync(`${dir}/block.ts`, blockTs)
writeFileSync(`${dir}/Block.astro`, list ? listAstro : plainAstro)
if (list) writeFileSync(`${dir}/data.ts`, dataTs)

const regPath = 'src/blocks/index.ts'
let reg = readFileSync(regPath, 'utf8')
reg = reg.replace(/(import type \{ BlockDef \})/, `import ${id} from './${id}/block'\n$1`)
reg = reg.replace(
  /(export const blocks[^=]*=\s*\[)([^\]]*)\]/,
  (_m, head, body) => `${head}${body.trim().replace(/,$/, '')}, ${id}]`,
)
writeFileSync(regPath, reg)

const touched = [`${dir}/block.ts`, `${dir}/Block.astro`, regPath]
if (list) touched.push(`${dir}/data.ts`)
for (const l of locales) {
  const p = `src/i18n/${l}.json`
  const json = JSON.parse(readFileSync(p, 'utf8'))
  json[id] = { title, nav: title, ...(list ? {} : { body: 'TODO(owner): content' }) }
  writeFileSync(p, `${JSON.stringify(json, null, 2)}\n`)
  touched.push(p)
}
execFileSync('pnpm', ['exec', 'biome', 'check', '--write', ...touched], { stdio: 'ignore' })

console.log(`created ${dir} (${list ? 'list' : 'text'}), registered last in ${regPath}, keys "${id}.*" in ${locales.join('/')}.
next: translate ${id}.title/nav in kk/ru, replace TODO(owner) with owner facts, move the registry entry if order matters,
      pnpm verify, then CHANGELOG [Unreleased] + docs/backlog.md + docs/state.md (docs/blocks.md step 6).`)
