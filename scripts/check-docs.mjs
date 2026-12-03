// Docs gate: agent docs stay small. Limits: AGENTS.md <= 120 lines, docs/**/*.md <= 100, README.md <= 60.
import { readdirSync, readFileSync } from 'node:fs'

const limits = [
  ['AGENTS.md', 120],
  ['README.md', 60],
  ...readdirSync('docs', { recursive: true })
    .filter((f) => f.endsWith('.md'))
    .map((f) => [`docs/${f}`, 100]),
]
let bad = 0
for (const [file, max] of limits) {
  const n = readFileSync(file, 'utf8').trimEnd().split('\n').length
  if (n > max) {
    console.error(`error ${file}: ${n} lines > ${max}. Split by topic or cut stale lines.`)
    bad++
  }
}
if (bad) process.exit(1)
console.log(`docs ok: ${limits.length} files within limits`)
