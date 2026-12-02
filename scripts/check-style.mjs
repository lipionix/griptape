// Design-law gate (docs/design.md): cheap greps for the most common slop. Source only, tokens.css exempt.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const EXEMPT = ['src/styles/tokens.css', 'src/pages/index.astro'] // tokens; pre-CSS redirect page
const walk = (d) =>
  readdirSync(d).flatMap((f) => {
    const p = join(d, f)
    return statSync(p).isDirectory() ? walk(p) : /\.(astro|css|ts)$/.test(p) ? [p] : []
  })
const rules = [
  [
    /#[0-9a-fA-F]{3,8}\b(?![\w-])/,
    'raw hex colour: use a token from tokens.css',
    (line) => !/theme-color|href="#|`#\$|'#|"#\w|\(#|#top|#main/.test(line),
  ],
  [/border-radius:(?!\s*0(?![.\d]))/, 'non-zero border-radius: everything is square'],
  [/\brounded-(?!none)\w+/, 'Tailwind rounded-*: everything is square'],
  [/transition(?:-property)?:\s*all\b|\btransition-all\b/, 'transition: all is banned: list properties'],
  [/box-shadow:|\bshadow-\w+/, 'shadows are banned (inset hairlines: use border)'],
  [/\banimate-(?:pulse|ping|bounce)\b/, 'pulse/ping/bounce animations are banned'],
  [/\b(?:bg|text|border)-\[|\b[wh]-\[\d/, 'Tailwind arbitrary value: use tokens'],
  [
    /font-family:(?!\s*(?:var\(--font-|inherit))/,
    'font-family must be var(--font-mono|display)',
    (line) => !/^\s*font-family: ["'](?:Geist Mono|Handjet)["'];$/.test(line),
  ],
]
const errors = []
for (const f of walk('src').filter((f) => !EXEMPT.includes(f))) {
  readFileSync(f, 'utf8')
    .split('\n')
    .forEach((line, i) => {
      if (line.includes('style-ok')) return // escape hatch: explain why on the same line
      for (const [re, msg, keep = () => true] of rules)
        if (re.test(line) && keep(line)) errors.push(`${f}:${i + 1}: ${msg}\n    ${line.trim()}`)
    })
}
if (errors.length) {
  for (const e of errors) console.error(`error ${e}`)
  process.exit(1)
}
console.log('style ok')
