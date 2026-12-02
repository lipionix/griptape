/** Reads design tokens from CSS (tokens.css is the source) for WebGL. */
export type Rgb = [number, number, number]
export interface Tokens {
  bg: Rgb
  phos: [Rgb, Rgb, Rgb, Rgb]
  signal: Rgb
  crt: number
  cellPx: number
}

function hex(v: string): Rgb {
  const m = v.trim().replace('#', '')
  const n = parseInt(m.length === 3 ? m.replace(/./g, (c) => c + c) : m.slice(0, 6), 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

export function readTokens(): Tokens {
  const cs = getComputedStyle(document.documentElement)
  const v = (name: string) => cs.getPropertyValue(name)
  const crtParam = new URLSearchParams(location.search).get('crt')
  const crt = crtParam !== null ? Math.min(1, Math.max(0, Number(crtParam) || 0)) : Number(v('--crt')) || 0.75
  // --cell is a clamp(); resolve it by measuring a probe element once.
  const probe = document.createElement('div')
  probe.style.cssText = 'position:absolute;visibility:hidden;width:var(--cell)'
  document.body.appendChild(probe)
  const cellPx = probe.getBoundingClientRect().width || 8
  probe.remove()
  return {
    bg: hex(v('--color-bg')),
    phos: [hex(v('--color-phos-0')), hex(v('--color-phos-1')), hex(v('--color-phos-2')), hex(v('--color-phos-3'))],
    signal: hex(v('--color-signal')),
    crt,
    cellPx,
  }
}
