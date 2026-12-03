/** F-02 cursor reticle: cached target rects (zero 60fps reflow), velocity squash-stretch (studiojamoora), target brackets. */
import { bindPointer, pointer } from '../lib/pointer'
import { ticker } from '../lib/ticker'

const TARGETS =
  'a:not([aria-disabled="true"]), button:not(:disabled):not([aria-disabled="true"]), summary:not([aria-disabled="true"]), [data-cursor]:not(html):not([aria-disabled="true"])'
const W = 24
const OUTSET = 1

export function mountCursor(cell: number): () => void {
  bindPointer()
  const root = document.documentElement
  const el = document.createElement('div')
  el.className = 'reticle brackets'
  el.setAttribute('aria-hidden', 'true')
  el.hidden = true
  const mark = document.createElement('span')
  mark.className = 'mark'
  mark.hidden = true
  el.append(mark)
  document.body.append(el)

  const p = [0, 0, cell * 2, cell * 2]
  const v = [0, 0, 0, 0]
  let cachedRects: DOMRect[] = []
  let rectsDirty = true
  let target: Element | null = null
  let targetRect: DOMRect | null = null
  let fresh = true
  let lastW = -1
  let lastH = -1
  let prevPx = 0
  let prevPy = 0
  let sx = 1
  let sy = 1

  const refreshRects = () => {
    const out: DOMRect[] = []
    const vw = innerWidth
    const vh = innerHeight
    for (const node of document.querySelectorAll(TARGETS)) {
      const r = node.getBoundingClientRect()
      if (r.width > 0 && r.height > 0 && r.right > 0 && r.left < vw && r.bottom > 0 && r.top < vh) out.push(r)
    }
    cachedRects = out
    rectsDirty = false
  }

  const magnet = (x: number, y: number): [number, number] => {
    if (rectsDirty) refreshRects()
    const range = cell * 4
    let best = range
    let dx = 0
    let dy = 0
    for (const r of cachedRects) {
      const tx = Math.max(r.left, Math.min(x, r.right))
      const ty = Math.max(r.top, Math.min(y, r.bottom))
      const vx = tx - x
      const vy = ty - y
      const dist = Math.hypot(vx, vy)
      if (!dist || dist >= best) continue
      best = dist
      const pull = ((1 - dist / range) * cell * 0.5) / dist
      dx = vx * pull
      dy = vy * pull
    }
    return [dx, dy]
  }

  const invalidate = () => {
    rectsDirty = true
    if (target?.isConnected) targetRect = target.getBoundingClientRect()
  }
  const over = (e: PointerEvent) => {
    const found = e.target instanceof Element ? e.target.closest(TARGETS) : null
    target = found
    targetRect = found ? found.getBoundingClientRect() : null
  }
  addEventListener('pointerover', over, { passive: true })
  document.addEventListener('scroll', invalidate, { capture: true, passive: true })
  addEventListener('resize', invalidate, { passive: true })
  root.dataset.cursor = 'on'

  const off = ticker.add(
    (_t, dt) => {
      el.hidden = !pointer.active
      if (!pointer.active) return
      const d = Math.min(dt, 0.05)

      let goal: number[]
      if (target?.isConnected && targetRect) {
        goal = [
          targetRect.left - OUTSET,
          targetRect.top - OUTSET,
          targetRect.width + OUTSET * 2,
          targetRect.height + OUTSET * 2,
        ]
      } else {
        const [ox, oy] = magnet(pointer.x, pointer.y)
        goal = [pointer.x + ox - cell, pointer.y + oy - cell, cell * 2, cell * 2]
      }
      if (fresh) {
        p.splice(0, 4, ...goal)
        prevPx = pointer.x
        prevPy = pointer.y
      }
      fresh = false

      // Studiojamoora velocity squash-stretch when free-moving
      const dvx = pointer.x - prevPx
      const dvy = pointer.y - prevPy
      prevPx = pointer.x
      prevPy = pointer.y
      const spd = Math.hypot(dvx, dvy)
      let goalSx = 1
      let goalSy = 1
      if (!target && spd > 2) {
        const stretch = Math.min(0.14, spd * 0.008)
        if (Math.abs(dvx) >= Math.abs(dvy) * 1.15) {
          goalSx = 1 + stretch
          goalSy = 1 - stretch * 0.8
        } else if (Math.abs(dvy) >= Math.abs(dvx) * 1.15) {
          goalSy = 1 + stretch
          goalSx = 1 - stretch * 0.8
        }
      }
      const sk = 1 - Math.exp(-d * 18)
      sx += (goalSx - sx) * sk
      sy += (goalSy - sy) * sk

      const free = !target && Math.abs((p[0] ?? 0) - (goal[0] ?? 0)) + Math.abs((p[2] ?? 0) - (goal[2] ?? 0)) < cell * 2
      if (free) {
        p.splice(0, 4, ...goal)
        v.fill(0)
      } else {
        const n = Math.ceil(d / 0.004)
        const h = d / n
        for (let k = 0; k < n; k++)
          for (let i = 0; i < 4; i++) {
            v[i] = (v[i] ?? 0) + (W * W * ((goal[i] ?? 0) - (p[i] ?? 0)) - 2 * W * (v[i] ?? 0)) * h
            p[i] = (p[i] ?? 0) + (v[i] ?? 0) * h
          }
      }

      const [x = 0, y = 0, w = 0, hh = 0] = p
      el.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`
      if (Math.abs(w - lastW) > 0.25) {
        el.style.width = `${w}px`
        lastW = w
      }
      if (Math.abs(hh - lastH) > 0.25) {
        el.style.height = `${hh}px`
        lastH = hh
      }
      el.toggleAttribute('data-on', !!target)
      const label = target instanceof HTMLElement ? (target.dataset.mark ?? '') : ''
      if (mark.textContent !== label) mark.textContent = label
      mark.hidden = !label
    },
    { priority: 5 },
  )

  return () => {
    off()
    removeEventListener('pointerover', over)
    document.removeEventListener('scroll', invalidate, { capture: true })
    removeEventListener('resize', invalidate)
    delete root.dataset.cursor
    el.remove()
  }
}
