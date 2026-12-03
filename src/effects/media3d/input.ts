/** Pointer/hover/drag bindings and ancestor scroll-clip math for media3d shelf items. */
import type { Kind, Model } from './models'
import type { ClipRect } from './scene'

export interface Obj {
  shelf: HTMLElement
  row: HTMLElement | null
  stage: HTMLElement | null
  btn: HTMLButtonElement
  slot: HTMLElement
  kind: Kind
  model?: Model
  active: boolean
  hover: boolean
  picked: boolean
  x: { h: number; s: number; tx: number; ty: number; ox: number; oy: number }
  v: { h: number; s: number; tx: number; ty: number; ox: number; oy: number }
  goal: { tx: number; ty: number; ox: number; oy: number }
  ptr: { x: number; y: number } | null
}

export const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n))

export function clipFor(el: HTMLElement, hudH: number): ClipRect {
  let l = 0
  let t = hudH
  let r = innerWidth
  let b = innerHeight
  let cur: HTMLElement | null = el.parentElement
  while (cur && cur !== document.body) {
    const cs = getComputedStyle(cur)
    if (/auto|scroll|hidden|clip/.test(cs.overflowX + cs.overflowY)) {
      const cr = cur.getBoundingClientRect()
      l = Math.max(l, cr.left)
      t = Math.max(t, cr.top)
      r = Math.min(r, cr.right)
      b = Math.min(b, cr.bottom)
    }
    cur = cur.parentElement
  }
  return { l, t, r, b }
}

/** Bind interactive drag-to-orbit and hover tilt on the `.stage-slot` inspection window. */
export function bindStage(
  stage: HTMLElement,
  shelf: HTMLElement,
  mine: Obj[],
  signal: AbortSignal,
  markDirty: () => void,
) {
  let drag: { x: number; y: number } | null = null
  const pickedOf = () => mine.find((o) => o.shelf === shelf && o.picked)
  stage.addEventListener(
    'pointerdown',
    (e) => {
      drag = { x: e.clientX, y: e.clientY }
      stage.setPointerCapture(e.pointerId)
    },
    { signal },
  )
  stage.addEventListener(
    'pointermove',
    (e) => {
      const picked = pickedOf()
      if (!picked) return
      if (drag) {
        picked.goal.ox = clamp(picked.goal.ox + (e.clientX - drag.x) * 0.012, -1.2, 1.2)
        picked.goal.oy = clamp(picked.goal.oy + (e.clientY - drag.y) * 0.01, -0.6, 0.6)
        drag = { x: e.clientX, y: e.clientY }
      } else {
        const b = stage.getBoundingClientRect()
        if (b.width > 0 && b.height > 0) {
          picked.goal.tx = clamp(((e.clientX - b.left) / b.width) * 2 - 1, -1, 1) * 0.55
          picked.goal.ty = clamp(((e.clientY - b.top) / b.height) * 2 - 1, -1, 1) * 0.55
        }
      }
      markDirty()
    },
    { signal, passive: true },
  )
  const end = () => {
    drag = null
  }
  stage.addEventListener('pointerup', end, { signal, passive: true })
  stage.addEventListener('pointercancel', end, { signal, passive: true })
  stage.addEventListener(
    'pointerleave',
    () => {
      drag = null
      const picked = pickedOf()
      if (!picked) return
      picked.goal.tx = 0
      picked.goal.ty = 0
      markDirty()
    },
    { signal, passive: true },
  )
}

/** Bind hover/focus/tilt listeners on one shelf item button. */
export function bindSlot(o: Obj, tilt: boolean, signal: AbortSignal, markDirty: () => void) {
  const on = (ev: string, fn: (e: PointerEvent) => void) =>
    o.btn.addEventListener(ev, fn as EventListener, { signal, passive: true })
  const rest = () => {
    o.hover = false
    o.goal.tx = 0
    o.goal.ty = 0
    o.ptr = null
    markDirty()
  }
  on('pointerenter', () => {
    o.hover = true
    markDirty()
  })
  on('pointerleave', rest)
  on('focus', () => {
    o.hover = true
    markDirty()
  })
  on('blur', rest)
  on('click', markDirty)
  if (!tilt) return
  on('pointermove', (e) => {
    const b = o.slot.getBoundingClientRect()
    if (b.width <= 0 || b.height <= 0) return
    if (o.ptr) {
      const dx = clamp(((e.clientX - o.ptr.x) / b.width) * 2, -1, 1)
      const dy = clamp(((e.clientY - o.ptr.y) / b.height) * 2, -1, 1)
      o.v.tx = clamp(o.v.tx + dx * 22, -32, 32)
      o.v.ty = clamp(o.v.ty + dy * 22, -32, 32)
    }
    o.ptr = { x: e.clientX, y: e.clientY }
    o.goal.tx = clamp(((e.clientX - b.left) / b.width) * 2 - 1, -1.1, 1.1)
    o.goal.ty = clamp(((e.clientY - b.top) / b.height) * 2 - 1, -1.1, 1.1)
    markDirty()
  })
}
