// Design-law gate (docs/design.md): cheap greps for the most common slop. Source only.
// Escape hatch: put `style-ok` on the same line, with the reason.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const TOKENS = 'src/styles/tokens.css' // the only file allowed raw values
const GLOBAL = 'src/styles/global.css' // the only file allowed gradients + rgb() literals
const walk = (d) =>
  readdirSync(d).flatMap((f) => {
    const p = join(d, f)
    return statSync(p).isDirectory() ? walk(p) : /\.(astro|css|ts)$/.test(p) ? [p] : []
  })

const NAMED =
  'red|blue|green|yellow|orange|purple|pink|white|black|gray|grey|cyan|magenta|teal|navy|maroon|lime|aqua|silver|brown|gold'
// [regex, message, keep(line, file), applies(file)]
const css = (f) => /\.(astro|css)$/.test(f)
const rules = [
  [
    /#[0-9a-fA-F]{3,8}\b(?![\w-])/,
    'raw hex colour: use a token',
    (l) => !/theme-color|href="#|`#\$|'#|"#\w|\(#|#top|#main/.test(l),
  ],
  [
    new RegExp(`(?:color|background|border[\\w-]*|fill|stroke|outline[\\w-]*)\\s*:[^;{]*\\b(?:${NAMED})\\b`),
    'named colour: use a token',
    () => true,
    css,
  ],
  [/\b(?:rgba?|hsla?)\(\s*\d/, 'rgb()/hsl() literal: use a token (global.css only)', (_l, f) => f !== GLOBAL, css],
  [/gradient\(/, 'gradient outside global.css: use a helper class from global.css', (_l, f) => f !== GLOBAL, css],
  [
    /(?<![\w.-])(\d*\.?\d+)px\b/,
    'raw px: use calc(var(--spacing) * n) or a size token (only 0/1/2px and @media breakpoints allowed)',
    (l) =>
      !/^\s*(?:@media|@container|\/\*|\*|\/\/)/.test(l) &&
      [...l.matchAll(/(?<![\w.-])(\d*\.?\d+)px\b/g)].some((m) => !['0', '1', '2'].includes(m[1])),
    css,
  ],
  [/\sstyle\s*=/, 'inline style=: use a scoped <style> with tokens', () => true, (f) => f.endsWith('.astro')],
  [
    /<img\b/,
    '<img>: use src/components/Figure.astro (optimised, alt per locale)',
    () => true,
    (f) => f.endsWith('.astro'),
  ],
  [
    /\b(?:href|src)=["']https?:/,
    'literal URL in markup: put it in the block data.ts and use ExtLink',
    () => true,
    (f) => f.endsWith('.astro'),
  ],
  [
    /^const \w+(?::[^=]+)? = \[\s*(?:\{|$)/,
    'list data in .astro: move it to src/blocks/<id>/data.ts',
    () => true,
    (f) => f.endsWith('.astro'),
  ],
  [/border-radius:(?!\s*0(?![.\d]))/, 'non-zero border-radius: everything is square'],
  [/transition(?:-property)?:\s*all\b/, 'transition: all is banned: list properties'],
  [/box-shadow:/, 'shadows are banned (inset hairlines: use border)'],
  [
    /font-family:(?!\s*(?:var\(--font-|inherit))/,
    'font-family must be var(--font-mono|display)',
    (l) => !/^\s*font-family: ["'](?:Geist Mono|Handjet)["'];$/.test(l),
  ],
]

/** Text a visitor can read that is not routed through t(): literal text nodes and literal a11y attributes. */
function literalText(src) {
  let s = src.replace(/^---[\s\S]*?\n---/, '').replace(/<!--[\s\S]*?-->/g, '')
  s = s.replace(/<(style|script)\b[\s\S]*?<\/\1>/g, '')
  let out = ''
  for (let i = 0, depth = 0; i < s.length; i++) {
    if (s[i] === '{') depth++
    else if (s[i] === '}') depth = Math.max(0, depth - 1)
    else if (!depth) out += s[i]
  }
  const found = []
  for (const m of out.matchAll(/\b(?:aria-label|alt|title|placeholder)="([^"]*)"/g)) found.push(m[1])
  for (const seg of out
    .replace(/<[^>]*>/g, '\0')
    .replace(/&\w+;/g, '')
    .split('\0'))
    found.push(seg)
  return found.map((x) => x.trim()).filter((x) => /[A-Za-z\u0400-\u04FF]{2,}/.test(x))
}

const errors = []
for (const f of walk('src').filter((f) => f !== TOKENS)) {
  const text = readFileSync(f, 'utf8')
  text.split('\n').forEach((line, i) => {
    if (line.includes('style-ok')) return
    for (const [re, msg, keep = () => true, applies = () => true] of rules)
      if (applies(f) && re.test(line) && keep(line, f)) errors.push(`${f}:${i + 1}: ${msg}\n    ${line.trim()}`)
  })
  if (f.endsWith('.astro'))
    for (const t of literalText(text))
      errors.push(`${f}: hard-coded visible text "${t.slice(0, 40)}": use t() and src/i18n/*.json`)
}
if (errors.length) {
  for (const e of errors) console.error(`error ${e}`)
  process.exit(1)
}
console.log('style ok')
