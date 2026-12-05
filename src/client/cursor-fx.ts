/** Reticle DOM construction, magnetic rect cache, phosphor trail, and spring helpers for cursor.ts. */

export function createReticleDom() {
  const mk = (tag: string, cls: string) => {
    const n = document.createElement(tag)
    n.className = cls
    n.setAttribute('aria-hidden', 'true')
    return n
  }
  const el = mk('div', 'reticle brackets')
  el.hidden = true
  const mark = mk('span', 'mark')
  mark.hidden = true
  el.append(mark)
  const ghosts = [0, 1, 2].map((i) => {
    const g = mk('div', 'reticle-ghost')
    g.dataset.g = String(i)
    g.hidden = true
    return g
  })
  const xhair = mk('div', 'reticle-xhair')
  xhair.hidden = true
  const xh = mk('span', 'xh')
  const xv = mk('span', 'xv')
  xhair.append(xh, xv)
  document.body.append(xhair, ...ghosts, el)
  return { el, mark, ghosts, xhair, xh, xv }
}

export function createMagnet(cell: number, selector: string) {
  let cached: DOMRect[] = []
  let dirty = true

  const refresh = () => {
    const out: DOMRect[] = []
    const vw = innerWidth
    const vh = innerHeight
    for (const node of document.querySelectorAll(selector)) {
      const r = node.getBoundingClientRect()
      if (r.width > 0 && r.height > 0 && r.right > 0 && r.left < vw && r.bottom > 0 && r.top < vh) out.push(r)
    }
    cached = out
    dirty = false
  }

  return {
    invalidate: () => {
      dirty = true
    },
    pull: (x: number, y: number): [number, number] => {
      if (dirty) refresh()
      const range = cell * 4
      let best = range
      let dx = 0
      let dy = 0
      for (const r of cached) {
        const tx = Math.max(r.left, Math.min(x, r.right))
        const ty = Math.max(r.top, Math.min(y, r.bottom))
        const vx = tx - x
        const vy = ty - y
        const dist = Math.hypot(vx, vy)
        if (!dist || dist >= best) continue
        best = dist
        const p = ((1 - dist / range) * cell * 0.5) / dist
        dx = vx * p
        dy = vy * p
      }
      return [dx, dy]
    },
  }
}

export function stepTrail(
  trail: number[][],
  ghosts: HTMLElement[],
  px: number,
  py: number,
  d: number,
  showTrail: boolean,
) {
  let lx = px
  let ly = py
  for (let i = 0; i < trail.length; i++) {
    const pt = trail[i]
    const g = ghosts[i]
    if (!pt || !g) continue
    const follow = 1 - Math.exp(-d * (22 - i * 5))
    pt[0] = (pt[0] ?? lx) + (lx - (pt[0] ?? lx)) * follow
    pt[1] = (pt[1] ?? ly) + (ly - (pt[1] ?? ly)) * follow
    lx = pt[0]
    ly = pt[1]
    const dist = Math.hypot(pt[0] - px, pt[1] - py)
    g.hidden = !showTrail && dist < 4
    if (!g.hidden) g.style.transform = `translate3d(${pt[0] - 2}px, ${pt[1] - 2}px, 0)`
  }
}

export function stepSpring(p: number[], v: number[], goal: number[], d: number, w: number) {
  const n = Math.ceil(d / 0.004)
  const h = d / n
  for (let k = 0; k < n; k++)
    for (let i = 0; i < 4; i++) {
      v[i] = (v[i] ?? 0) + (w * w * ((goal[i] ?? 0) - (p[i] ?? 0)) - 2 * w * (v[i] ?? 0)) * h
      p[i] = (p[i] ?? 0) + (v[i] ?? 0) * h
    }
}
