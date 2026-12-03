/** F-02 cursor reticle: context modes (drag/etch/press), 3-echo phosphor trail, hold-to-scan crosshair, zero 60fps reflow. */
import { bindPointer, pointer } from '../lib/pointer'
import { ticker } from '../lib/ticker'

const TARGETS =
  'a:not([aria-disabled="true"]), button:not(:disabled):not([aria-disabled="true"]), summary:not([aria-disabled="true"]), [data-cursor]:not(html):not([aria-disabled="true"])'
const STAGE_SEL = '.shelf[data-live] [data-carousel-stage]'
const ETCH_SEL = 'h1.name, .strip .h2, [data-etch]'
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

  // 3-pixel phosphor echo trail (pure translate3d, zero layout cost)
  const ghosts = [0, 1, 2].map((i) => {
    const g = document.createElement('div')
    g.className = 'reticle-ghost'
    g.dataset.g = String(i)
    g.setAttribute('aria-hidden', 'true')
    g.hidden = true
    return g
  })

  // Oscilloscope hold-to-scan full-viewport hairlines
  const xhair = document.createElement('div')
  xhair.className = 'reticle-xhair'
  xhair.setAttribute('aria-hidden', 'true')
  xhair.hidden = true
  const xh = document.createElement('span')
  xh.className = 'xh'
  const xv = document.createElement('span')
  xv.className = 'xv'
  xhair.append(xh, xv)

  document.body.append(xhair, ...ghosts, el)

  const p = [0, 0, cell * 2, cell * 2]
  const v = [0, 0, 0, 0]
  const trail = [
    [0, 0],
    [0, 0],
    [0, 0],
  ]
  let cachedRects: DOMRect[] = []
  let rectsDirty = true
  let target: Element | null = null
  let targetRect: DOMRect | null = null
  let mode: '' | 'drag' | 'etch' = ''
  let pressed = false
  let holdOnBg = false
  let holdAt = 0
  let wasScanning = false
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
    const node = e.target instanceof Element ? e.target : null
    const found = node?.closest(TARGETS) ?? null
    target = found
    targetRect = found ? found.getBoundingClientRect() : null
    if (!found && node?.closest(STAGE_SEL)) mode = 'drag'
    else if (!found && node?.closest(ETCH_SEL)) mode = 'etch'
    else mode = ''
  }
  const onDown = (e: PointerEvent) => {
    if (e.button !== 0) return
    pressed = true
    holdOnBg = !target && mode !== 'drag'
    holdAt = performance.now()
  }
  const onUp = () => {
    pressed = false
    holdOnBg = false
    xhair.hidden = true
    if (wasScanning) {
      wasScanning = false
      dispatchEvent(new CustomEvent('tv:scan', { detail: { active: false } }))
    }
  }

  addEventListener('pointerover', over, { passive: true })
  addEventListener('pointerdown', onDown, { passive: true })
  addEventListener('pointerup', onUp, { passive: true })
  addEventListener('pointercancel', onUp, { passive: true })
  document.addEventListener('scroll', invalidate, { capture: true, passive: true })
  addEventListener('resize', invalidate, { passive: true })
  root.dataset.cursor = 'on'

  const off = ticker.add(
    (_t, dt) => {
      el.hidden = !pointer.active
      if (!pointer.active) {
        for (const g of ghosts) g.hidden = true
        xhair.hidden = true
        return
      }
      const d = Math.min(dt, 0.05)

      let goal: number[]
      if (target?.isConnected && targetRect) {
        const inset = pressed ? -2 : OUTSET
        goal = [
          targetRect.left - inset,
          targetRect.top - inset,
          Math.max(8, targetRect.width + inset * 2),
          Math.max(8, targetRect.height + inset * 2),
        ]
      } else if (mode === 'drag') {
        const bw = pressed ? cell * 3 : cell * 4.5
        const bh = pressed ? cell * 2 : cell * 2.5
        goal = [pointer.x - bw / 2, pointer.y - bh / 2, bw, bh]
      } else {
        const [ox, oy] = magnet(pointer.x, pointer.y)
        goal = [pointer.x + ox - cell, pointer.y + oy - cell, cell * 2, cell * 2]
      }
      if (fresh) {
        p.splice(0, 4, ...goal)
        prevPx = pointer.x
        prevPy = pointer.y
        for (const pt of trail) {
          pt[0] = pointer.x
          pt[1] = pointer.y
        }
      }
      fresh = false

      const dvx = pointer.x - prevPx
      const dvy = pointer.y - prevPy
      prevPx = pointer.x
      prevPy = pointer.y
      const spd = Math.hypot(dvx, dvy)

      // Update 3-echo phosphor trail when moving freely
      const showTrail = !target && spd > 2.5
      let lx = pointer.x
      let ly = pointer.y
      for (let i = 0; i < trail.length; i++) {
        const pt = trail[i]
        const g = ghosts[i]
        if (!pt || !g) continue
        const follow = 1 - Math.exp(-d * (22 - i * 5))
        pt[0] = (pt[0] ?? lx) + (lx - (pt[0] ?? lx)) * follow
        pt[1] = (pt[1] ?? ly) + (ly - (pt[1] ?? ly)) * follow
        lx = pt[0]
        ly = pt[1]
        const dist = Math.hypot(pt[0] - pointer.x, pt[1] - pointer.y)
        g.hidden = !showTrail && dist < 4
        if (!g.hidden) g.style.transform = `translate3d(${pt[0] - 2}px, ${pt[1] - 2}px, 0)`
      }

      // Hold-to-scan oscilloscope crosshair on empty background (> 140ms hold)
      const scanning = holdOnBg && performance.now() - holdAt > 140
      xhair.hidden = !scanning
      if (scanning) {
        xh.style.transform = `translate3d(0, ${Math.round(pointer.y)}px, 0)`
        xv.style.transform = `translate3d(${Math.round(pointer.x)}px, 0, 0)`
        dispatchEvent(new CustomEvent('tv:scan', { detail: { active: true, y: pointer.y / Math.max(1, innerHeight) } }))
        wasScanning = true
      } else if (wasScanning) {
        wasScanning = false
        dispatchEvent(new CustomEvent('tv:scan', { detail: { active: false } }))
      }

      // Velocity squash-stretch
      let goalSx = 1
      let goalSy = 1
      if (!target && spd > 2) {
        const stretch = Math.min(0.16, spd * 0.008)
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

      const free =
        !target &&
        mode !== 'drag' &&
        Math.abs((p[0] ?? 0) - (goal[0] ?? 0)) + Math.abs((p[2] ?? 0) - (goal[2] ?? 0)) < cell * 2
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
      el.toggleAttribute('data-press', pressed)
      if (mode) el.dataset.mode = mode
      else delete el.dataset.mode

      let label = target instanceof HTMLElement ? (target.dataset.mark ?? '') : ''
      if (scanning)
        label = `[${String(Math.floor(pointer.x / cell)).padStart(3, '0')}:${String(Math.floor(pointer.y / cell)).padStart(3, '0')}]`
      else if (mode === 'drag') label = pressed ? '◄ ►' : '‹ ›'
      if (mark.textContent !== label) mark.textContent = label
      mark.hidden = !label
    },
    { priority: 5 },
  )

  return () => {
    off()
    removeEventListener('pointerover', over)
    removeEventListener('pointerdown', onDown)
    removeEventListener('pointerup', onUp)
    removeEventListener('pointercancel', onUp)
    document.removeEventListener('scroll', invalidate, { capture: true })
    removeEventListener('resize', invalidate)
    delete root.dataset.cursor
    el.remove()
    xhair.remove()
    for (const g of ghosts) g.remove()
  }
}
