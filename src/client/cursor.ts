/** F-02 cursor reticle: critically damped spring quantised to field cells, brackets around targets. */
import { bindPointer, pointer } from '../lib/pointer'
import { ticker } from '../lib/ticker'

const TARGETS = 'a, button, summary, [data-cursor]:not(html)'
const W = 16 // spring rate (rad/s), arcmarumo caption spring; critically damped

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
  const over = (e: PointerEvent) => {
    target = e.target instanceof Element ? e.target.closest(TARGETS) : null
  }
  addEventListener('pointerover', over, { passive: true })
  root.dataset.cursor = 'on'
  const q = (n: number) => Math.round(Math.round(n / cell) * cell)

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
      // semi-implicit Euler in <= 4 ms substeps: stable at any frame rate
      const n = Math.ceil(Math.min(dt, 0.1) / 0.004)
      const h = Math.min(dt, 0.1) / n
      for (let k = 0; k < n; k++)
        for (let i = 0; i < 4; i++) {
          v[i] = (v[i] ?? 0) + (W * W * ((goal[i] ?? 0) - (p[i] ?? 0)) - 2 * W * (v[i] ?? 0)) * h
          p[i] = (p[i] ?? 0) + (v[i] ?? 0) * h
        }
      const [x = 0, y = 0, w = 0, hh = 0] = p.map(q)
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
