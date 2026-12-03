// Manual health report for the maintenance pass (docs/maintenance.md). Prints, never fails.
import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const walk = (d) =>
  readdirSync(d).flatMap((f) => {
    const p = join(d, f)
    return statSync(p).isDirectory() ? walk(p) : [p]
  })
const run = (cmd, args) => {
  try {
    return execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
  } catch (e) {
    return `${e.stdout ?? ''}${e.stderr ?? ''}`.trim()
  }
}
const files = [...walk('src'), ...walk('scripts'), ...walk('tests')].filter((f) => /\.(ts|mjs|astro|css)$/.test(f))
const count = (re, list = files) =>
  list.map((f) => [f, (readFileSync(f, 'utf8').match(re) || []).length]).filter(([, n]) => n)
const sum = (rows) => rows.reduce((n, [, c]) => n + c, 0)
const section = (t) => console.log(`\n## ${t}`)

section('Largest files (limit 300, check:arch)')
for (const [f, n] of files
  .map((f) => [f, readFileSync(f, 'utf8').split('\n').length])
  .sort((a, b) => b[1] - a[1])
  .slice(0, 8))
  console.log(`${String(n).padStart(4)}  ${f}`)

section('Placeholders and markers')
const content = [...walk('src/i18n').filter((f) => f.endsWith('.json')), ...walk('src/blocks')]
console.log(`TODO(owner): ${sum(count(/TODO\(owner\)/g, content))} (facts the owner still owes)`)
console.log(`TODO(<backlog id>): ${sum(count(/\b(?:TODO|FIXME)\([A-Z]-\d\d\)/g))}`)
for (const [name, re] of [
  ['style-ok', /style-ok/g],
  ['biome-ignore', /biome-ignore/g],
  ['@ts-expect-error', /@ts-expect-error/g],
]) {
  const rows = count(re).filter(([f]) => !f.startsWith('scripts/'))
  console.log(`${name}: ${sum(rows)}${rows.length ? `  (${rows.map(([f, n]) => `${f}:${n}`).join(', ')})` : ''}`)
}

section('Docs (limits: AGENTS 120, README 60, docs 100)')
const docs = ['AGENTS.md', 'README.md', ...walk('docs').filter((f) => f.endsWith('.md'))]
for (const [f, n] of docs
  .map((f) => [f, readFileSync(f, 'utf8').trimEnd().split('\n').length])
  .sort((a, b) => b[1] - a[1])
  .slice(0, 5))
  console.log(`${String(n).padStart(4)}  ${f}`)

section('Process')
const backlog = readFileSync('docs/backlog.md', 'utf8')
console.log(
  `backlog: ${(backlog.match(/- \[ \]/g) || []).length} open, ${(backlog.match(/- \[x\]/g) || []).length} done`,
)
const last = run('git', ['log', '-1', '--format=%h %cs', '--', 'docs/state.md'])
console.log(`docs/state.md last updated: ${last || 'never'}`)
const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
console.log(
  `dependencies: ${Object.keys(pkg.dependencies ?? {}).length} runtime, ${Object.keys(pkg.devDependencies ?? {}).length} dev`,
)
console.log(
  `outdated (pinned on purpose; upgrades need an ADR):\n${run('pnpm', ['outdated', '--format', 'list']) || 'none'}`,
)

section('knip (unused files, exports, deps)')
console.log(run('pnpm', ['exec', 'knip', '--no-progress']) || 'clean')
