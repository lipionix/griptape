// Anti-entropy gate (docs/maintenance.md): file size, import boundaries, src layout, unused effects,
// untracked code TODOs and hacks, dependencies without an ADR, stale docs/state.md.
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, normalize, relative } from 'node:path'

const MAX_LINES = 300
const OVER_LIMIT = {} // grandfathered files (none left); never add entries
const SRC_DIRS = [
  'assets',
  'blocks',
  'client',
  'components',
  'effects',
  'gl',
  'i18n',
  'layouts',
  'lib',
  'pages',
  'styles',
]
const errors = []
const warnings = []
const walk = (d) =>
  readdirSync(d).flatMap((f) => {
    const p = join(d, f)
    return statSync(p).isDirectory() ? walk(p) : [p]
  })
const code = (f) => /\.(ts|mjs|astro|css)$/.test(f)
const files = [...walk('src'), ...walk('scripts'), ...walk('tests')].filter(code)

// 1. size
for (const f of files) {
  const n = readFileSync(f, 'utf8').split('\n').length
  const max = OVER_LIMIT[f] ?? MAX_LINES
  if (n > max) errors.push(`${f}: ${n} lines > ${max}. Split by responsibility (one module, one job).`)
}

// 2. src layout: only known top-level folders
for (const d of readdirSync('src'))
  if (statSync(join('src', d)).isDirectory() && !SRC_DIRS.includes(d))
    errors.push(`src/${d}/: unknown folder. Use an existing one (docs/architecture.md) or record a decision first.`)

// 3. import boundaries (paths relative to src/)
const allowed = (from) => {
  const [area, sub] = from.split('/')
  const block = area === 'blocks' && sub && !sub.includes('.') ? sub : null
  if (block)
    return [`blocks/${block}/`, 'blocks/types.ts', 'components/', 'i18n/', 'lib/program.ts', `assets/${block}/`]
  if (area === 'effects') {
    const own = sub && !sub.includes('.') ? [`effects/${sub}/`] : ['effects/']
    return [...own, 'effects/types.ts', 'lib/', 'i18n/locales.ts', 'i18n/index.ts']
  }
  return (
    {
      blocks: ['blocks/', 'i18n/', 'lib/program.ts', 'components/'],
      components: ['components/', 'blocks/index.ts', 'blocks/types.ts', 'i18n/', 'lib/program.ts'],
      gl: ['gl/', 'lib/'],
      lib: ['lib/', 'i18n/locales.ts', 'i18n/index.ts'],
      client: ['client/', 'lib/', 'gl/', 'effects/loader.ts', 'effects/types.ts', 'i18n/locales.ts'],
      i18n: ['i18n/'],
      layouts: ['layouts/', 'components/', 'i18n/', 'lib/', 'styles/', 'client/'],
      pages: ['pages/', 'layouts/', 'components/', 'blocks/index.ts', 'blocks/types.ts', 'i18n/', 'styles/'],
      styles: ['styles/'],
    }[area] ?? []
  )
}
const importRe =
  /(?:import|export)\s[^'"]*?from\s*['"](\.[^'"]+)['"]|import\s*\(?\s*['"](\.[^'"]+)['"]|import\.meta\.glob\(\s*['"](\.[^'"]+)['"]/g
for (const f of files.filter((f) => f.startsWith('src/'))) {
  const from = relative('src', f)
  const ok = allowed(from)
  for (const m of readFileSync(f, 'utf8').matchAll(importRe)) {
    const spec = m[1] ?? m[2] ?? m[3]
    let to = normalize(join(dirname(from), spec)).replace(/\\/g, '/')
    if (existsSync(join('src', to)) && statSync(join('src', to)).isDirectory()) to += '/index'
    const typeOnly = /^import type\b|^export type\b/.test(m[0])
    if (from.startsWith('client/') && to.startsWith('i18n/') && to !== 'i18n/locales' && !typeOnly)
      errors.push(
        `${f}: client code imports ${spec} (JSON would ship to the browser; use i18n/locales or a type import)`,
      )
    if (!ok.some((p) => to === p.replace(/\.ts$/, '') || to.startsWith(p) || `${to}.ts` === p))
      errors.push(`${f}: may not import ${spec} (boundaries: docs/architecture.md)`)
  }
}

// 4. every effect folder is used by a block (or a shared component via data-effect) (no half-done features)
const blockDefs = [...walk('src/blocks'), ...walk('src/components')]
  .filter((f) => f.endsWith('block.ts') || f.endsWith('.astro'))
  .map((f) => readFileSync(f, 'utf8'))
  .join('\n')
for (const e of readdirSync('src/effects').filter((d) => statSync(join('src/effects', d)).isDirectory()))
  if (!blockDefs.includes(`effect: '${e}'`) && !blockDefs.includes(`data-effect="${e}"`))
    errors.push(`src/effects/${e}/: no block uses it. Wire it up or delete it.`)

// 5. code TODOs must point at a backlog item; no silenced type errors
const backlog = readFileSync('docs/backlog.md', 'utf8')
for (const f of files.filter((f) => f !== 'scripts/check-arch.mjs')) {
  readFileSync(f, 'utf8')
    .split('\n')
    .forEach((line, i) => {
      const at = `${f}:${i + 1}`
      for (const m of line.matchAll(/(?:\/\/|\/\*|<!--|^\s*\*).*?\b(TODO|FIXME|HACK|XXX)\b(\(([^)]*)\))?/g)) {
        const tag = m[3] ?? ''
        if (tag.startsWith('owner')) continue
        if (!/^[A-Z]-\d\d$/.test(tag))
          errors.push(`${at}: ${m[1]} without a backlog id: write ${m[1]}(B-07) and add the item to docs/backlog.md`)
        else if (!backlog.includes(`[ ] ${tag} `))
          errors.push(`${at}: ${m[1]}(${tag}) is not an open item in docs/backlog.md`)
      }
      if (/@ts-ignore|@ts-nocheck|\bas any\b|:\s*any\b/.test(line))
        errors.push(`${at}: silenced types (@ts-ignore/any). Fix the type instead.`)
    })
}

// 6. every dependency has a decision
const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
const decisions = readFileSync('docs/decisions.md', 'utf8')
for (const dep of Object.keys({ ...pkg.dependencies, ...pkg.devDependencies }))
  if (!decisions.includes(`\`${dep}\``))
    errors.push(`package.json: "${dep}" has no row in docs/decisions.md (owner approval + ADR first)`)

// 7. docs/state.md kept fresh
if (existsSync('.git')) {
  try {
    const git = (...a) => execFileSync('git', a, { encoding: 'utf8' }).trim()
    const last = git('log', '-1', '--format=%H', '--', 'docs/state.md')
    const n = last ? Number(git('rev-list', '--count', `${last}..HEAD`, '--', 'src')) : 0
    if (n > 10) warnings.push(`docs/state.md is ${n} src commits old: update it (AGENTS.md, session end)`)
  } catch {}
}

for (const w of warnings) console.warn(`warn  ${w}`)
if (errors.length) {
  for (const e of errors) console.error(`error ${e}`)
  process.exit(1)
}
console.log(`arch ok: ${files.length} files <= ${MAX_LINES} lines, boundaries, effects, todos, deps`)
