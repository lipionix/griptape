/** F-02 cursor reticle: pointer stays true; visual mark attracts gently, then frames hovered targets. */
import { bindPointer, pointer } from '../lib/pointer'
import { ticker } from '../lib/ticker'

const TARGETS =
  'a:not([aria-disabled="true"]), button:not(:disabled):not([aria-disabled="true"]), summary:not([aria-disabled="true"]), [data-cursor]:not(html):not([aria-disabled="true"])'
const W = 24 // spring rate (rad/s) for target snaps; critically damped
const OUTSET = 1 // brackets sit in the 1px ring just outside the border box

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
  // x, y, w, h: position and size, each with velocity
  const p = [0, 0, cell * 2, cell * 2]
  const v = [0, 0, 0, 0]
  const targets = new Set(document.querySelectorAll(TARGETS))
  let target: Element | null = null
  let fresh = true
  let magnetDirty = true
  let offset: [number, number] = [0, 0]
  const magnet = (x: number, y: number): [number, number] => {
    const range = cell * 4
    let best = range
    let dx = 0
    let dy = 0
    for (const el of targets) {
      if (!el.isConnected) continue
      const r = el.getBoundingClientRect()
      const tx = Math.max(r.left, Math.min(x, r.right))
      const ty = Math.max(r.top, Math.min(y, r.bottom))
      const vx = tx - x
      const vy = ty - y
      const distance = Math.hypot(vx, vy)
      if (!r.width || !r.height || !distance || distance >= best) continue
      best = distance
      const pull = ((1 - distance / range) * cell * 0.5) / distance
      dx = vx * pull
      dy = vy * pull
    }
    return [dx, dy]
  }
  const invalidateMagnet = () => {
    magnetDirty = true
  }
  const over = (e: PointerEvent) => {
    const found = e.target instanceof Element ? e.target.closest(TARGETS) : null
    if (found) targets.add(found)
    target = found
    invalidateMagnet()
  }
  addEventListener('pointerover', over, { passive: true })
  addEventListener('pointermove', invalidateMagnet, { passive: true })
  addEventListener('scroll', invalidateMagnet, { passive: true })
  addEventListener('resize', invalidateMagnet, { passive: true })
  root.dataset.cursor = 'on'
  const off = ticker.add(
    (_t, dt) => {
      el.hidden = !pointer.active
      if (!pointer.active) return
      let goal: number[]
      if (target?.isConnected) {
        const r = target.getBoundingClientRect()
        goal = [r.left - OUTSET, r.top - OUTSET, r.width + OUTSET * 2, r.height + OUTSET * 2]
      } else {
        if (magnetDirty) {
          offset = magnet(pointer.x, pointer.y)
          magnetDirty = false
        }
        goal = [pointer.x + offset[0] - cell, pointer.y + offset[1] - cell, cell * 2, cell * 2]
      }
      if (fresh) p.splice(0, 4, ...goal)
      fresh = false
      // free pointer: no lag (a lagging cursor reads as a slow page)
      const free = !target && Math.abs((p[0] ?? 0) - (goal[0] ?? 0)) + Math.abs((p[2] ?? 0) - (goal[2] ?? 0)) < cell * 2
      if (free) {
        p.splice(0, 4, ...goal)
        v.fill(0)
      }
      // semi-implicit Euler in <= 4 ms substeps: stable at any frame rate
      const n = Math.ceil(Math.min(dt, 0.1) / 0.004)
      const h = Math.min(dt, 0.1) / n
      for (let k = 0; k < n; k++)
        for (let i = 0; i < 4; i++) {
          v[i] = (v[i] ?? 0) + (W * W * ((goal[i] ?? 0) - (p[i] ?? 0)) - 2 * W * (v[i] ?? 0)) * h
          p[i] = (p[i] ?? 0) + (v[i] ?? 0) * h
        }
      const [x = 0, y = 0, w = 0, hh = 0] = p
      el.style.transform = `translate(${x}px, ${y}px)`
      el.style.width = `${w}px`
      el.style.height = `${hh}px`
      el.toggleAttribute('data-on', !!target)
      const label = target instanceof HTMLElement ? (target.dataset.mark ?? '') : ''
      mark.textContent = label
      mark.hidden = !label
    },
    { priority: 5 },
  )

  return () => {
    off()
    removeEventListener('pointerover', over)
    removeEventListener('pointermove', invalidateMagnet)
    removeEventListener('scroll', invalidateMagnet)
    removeEventListener('resize', invalidateMagnet)
    delete root.dataset.cursor
    el.remove()
  }
}
