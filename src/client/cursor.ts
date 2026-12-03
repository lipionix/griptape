/** F-02 cursor reticle: follows the pointer 1:1; springs (quantised to field cells) only when snapping to/from targets. */
import { bindPointer, pointer } from '../lib/pointer'
import { ticker } from '../lib/ticker'

const TARGETS = 'a, button, summary, [data-cursor]:not(html)'
const W = 24 // spring rate (rad/s) for target snaps; critically damped

export function mountCursor(cell: number): () => void {
  bindPointer()
  const root = document.documentElement
  const el = document.createElement('div')
  el.className = 'reticle brackets'
  el.setAttribute('aria-hidden', 'true')
  el.hidden = true
  document.body.append(el)
  // x, y, w, h: position and size, each with velocity
  const p = [0, 0, cell * 2, cell * 2]
  const v = [0, 0, 0, 0]
  let target: Element | null = null
  let fresh = true
  const snap = (x: number, y: number, w: number, h: number): [number, number, number, number] => {
    const left = Math.floor(x / cell) * cell
    const top = Math.floor(y / cell) * cell
    const right = Math.ceil((x + w) / cell) * cell
    const bottom = Math.ceil((y + h) / cell) * cell
    return [left, top, right - left, bottom - top]
  }
  const over = (e: PointerEvent) => {
    target = e.target instanceof Element ? e.target.closest(TARGETS) : null
  }
  addEventListener('pointerover', over, { passive: true })
  root.dataset.cursor = 'on'
  const off = ticker.add(
    (_t, dt) => {
      el.hidden = !pointer.active
      if (!pointer.active) return
      let goal: number[]
      if (target?.isConnected) {
        const r = target.getBoundingClientRect()
        goal = [r.left - cell, r.top - cell, r.width + cell * 2, r.height + cell * 2]
      } else goal = [pointer.x - cell, pointer.y - cell, cell * 2, cell * 2]
      if (fresh) p.splice(0, 4, ...goal)
      fresh = false
      // free pointer: no lag, no grid steps (a lagging cursor reads as a slow page)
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
      const [x = 0, y = 0, w = 0, hh = 0] = free ? p : snap(p[0] ?? 0, p[1] ?? 0, p[2] ?? 0, p[3] ?? 0)
      el.style.transform = `translate(${x}px, ${y}px)`
      el.style.width = `${Math.max(cell * 2, w)}px`
      el.style.height = `${Math.max(cell * 2, hh)}px`
      el.toggleAttribute('data-on', !!target)
    },
    { priority: 5 },
  )

  return () => {
    off()
    removeEventListener('pointerover', over)
    delete root.dataset.cursor
    el.remove()
  }
}
