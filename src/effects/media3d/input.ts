/** Carousel drag, click-to-center, hover tilt and ancestor scroll-clip math for media3d. */
import { type LayoutRect, layoutRect } from '../../lib/rect'
import type { Kind, Model } from './models'
import type { ClipRect } from './scene'

export interface ShelfState {
  shelf: HTMLElement
  stage: HTMLElement
  kind: Kind
  models: Model[]
  rect: LayoutRect | null
  clip: ClipRect | null
  target: number
  pos: number
  vel: number
  open: boolean
  openX: number
  openV: number
  flipT: number
  flipDir: number
  tx: number
  ty: number
  goalTx: number
  goalTy: number
  dragging: boolean
}

const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n))

export function clipFor(el: HTMLElement, hudH: number): ClipRect {
  let l = 0
  let t = hudH
  let r = innerWidth
  let b = innerHeight
  let cur: HTMLElement | null = el.parentElement
  while (cur && cur !== document.body) {
    const cs = getComputedStyle(cur)
    if (/auto|scroll|hidden|clip/.test(cs.overflowX + cs.overflowY)) {
      const cr = layoutRect(cur)
      l = Math.max(l, cr.left)
      t = Math.max(t, cr.top)
      r = Math.min(r, cr.right)
      b = Math.min(b, cr.bottom)
    }
    cur = cur.parentElement
  }
  return { l, t, r, b }
}

/** Bind drag-to-scrub, click left/right to focus, click center to inspect/open, and hover tilt. */
export function bindCarousel(
  s: ShelfState,
  tilt: boolean,
  signal: AbortSignal,
  markDirty: () => void,
  onGlitch: () => void,
  onPick: (x: number, y: number) => number,
) {
  let lastX = 0
  let moved = 0
  let lastDragSlot = 0
  const emitShelf = (action: 'step' | 'open' | 'close' | 'drag', dir?: -1 | 1, clientX?: number, idx?: number) => {
    const pan = clientX !== undefined ? clamp((clientX / Math.max(1, innerWidth) - 0.5) * 0.44, -0.22, 0.22) : undefined
    dispatchEvent(new CustomEvent('tv:shelf', { detail: { kind: s.kind, action, dir, pan, idx } }))
  }
  const syncOpen = (open: boolean, emit = true, clientX?: number, requestVinyl = emit) => {
    if (s.open === open && emit) return
    s.open = open
    s.shelf.dataset.open = String(open)
    const n = s.models.length
    const idx = n ? ((Math.round(s.target) % n) + n) % n : 0
    if (s.flipT > 0) {
      s.flipT = 0
      s.models[idx]?.bookPages?.finishFlip()
    }
    if (open && s.kind === 'book') s.models[idx]?.bookPages?.draw(0)
    const id = s.shelf.querySelector<HTMLElement>(`li[data-idx="${idx}"]`)?.dataset.item ?? ''
    if (emit) {
      emitShelf(open ? 'open' : 'close', undefined, clientX, idx)
      onGlitch()
    }
    if (requestVinyl && s.kind === 'vinyl') {
      dispatchEvent(new CustomEvent('tv:vinyl-request', { detail: { idx, play: open } }))
    }
    s.shelf.dispatchEvent(
      new CustomEvent('shelf:play', {
        bubbles: true,
        detail: { kind: s.kind, index: idx, id, playing: open },
      }),
    )
    markDirty()
  }
  const setIdx = (idx: number, clientX?: number) => {
    const n = s.models.length
    if (!n) return
    const next = Math.round(idx)
    const wrapped = ((next % n) + n) % n
    const prev = s.target
    s.target = next
    if (next !== prev) {
      onGlitch()
      emitShelf('step', next > prev ? 1 : -1, clientX, wrapped)
      if (s.kind === 'vinyl' && s.open) {
        dispatchEvent(new CustomEvent('tv:vinyl-request', { detail: { idx: wrapped, play: true } }))
      }
    }
    if (s.open && s.kind !== 'vinyl') syncOpen(false, false)
    s.shelf.dispatchEvent(new CustomEvent('shelf:set', { detail: wrapped }))
    markDirty()
  }

  s.shelf.addEventListener(
    'shelf:change',
    (e) => {
      const n = s.models.length
      if (!n) return
      const want = (e as CustomEvent<number>).detail
      const curMod = ((Math.round(s.target) % n) + n) % n
      if (want !== curMod) {
        let delta = want - curMod
        if (delta > n / 2) delta -= n
        if (delta < -n / 2) delta += n
        s.target += delta
        if (s.open && s.kind !== 'vinyl') syncOpen(false, false)
        else if (s.open && s.kind === 'vinyl') {
          dispatchEvent(new CustomEvent('tv:vinyl-request', { detail: { idx: want, play: true } }))
        }
        onGlitch()
      }
      markDirty()
    },
    { signal },
  )

  s.shelf.addEventListener('shelf:toggle-open', () => syncOpen(!s.open, true), { signal })

  s.shelf.addEventListener(
    'shelf:open',
    (e) => {
      const d = (e as CustomEvent<boolean | { open: boolean; emit?: boolean }>).detail
      const open = typeof d === 'boolean' ? d : d.open
      const emit = typeof d === 'boolean' ? true : (d.emit ?? true)
      syncOpen(open, emit, undefined, false)
    },
    { signal },
  )

  if (s.kind === 'book') {
    addEventListener(
      'keydown',
      (e) => {
        if (s.open && e.key === 'Escape') {
          e.preventDefault()
          syncOpen(false, true)
        }
      },
      { signal },
    )
    document.addEventListener(
      'pointerdown',
      (e) => {
        if (!s.open) return
        const el = e.target as HTMLElement | null
        if (!el || s.stage.contains(el) || el.closest('[data-inspect]')) return
        syncOpen(false, true, e.clientX)
      },
      { signal },
    )
  }

  addEventListener(
    'tv:jump',
    () => {
      if (s.open) syncOpen(false, false)
    },
    { signal },
  )

  s.stage.addEventListener(
    'pointerdown',
    (e) => {
      s.dragging = true
      lastX = e.clientX
      moved = 0
      lastDragSlot = Math.round(s.pos)
      s.stage.setPointerCapture(e.pointerId)
      markDirty()
    },
    { signal },
  )

  s.stage.addEventListener(
    'pointermove',
    (e) => {
      if (s.dragging) {
        const dx = e.clientX - lastX
        lastX = e.clientX
        moved += Math.abs(dx)
        const span = Math.max(160, s.stage.clientWidth * 0.22)
        s.pos -= dx / span
        s.vel = (-dx / span) * 18
        const slot = Math.round(s.pos)
        if (slot !== lastDragSlot) {
          lastDragSlot = slot
          emitShelf('drag', undefined, e.clientX)
        }
        markDirty()
      } else if (tilt) {
        const b = s.stage.getBoundingClientRect()
        if (b.width > 0 && b.height > 0) {
          s.goalTx = clamp(((e.clientX - b.left) / b.width) * 2 - 1, -1, 1)
          s.goalTy = clamp(((e.clientY - b.top) / b.height) * 2 - 1, -1, 1)
          markDirty()
        }
      }
    },
    { signal, passive: true },
  )

  const finish = (e: PointerEvent) => {
    if (!s.dragging) return
    s.dragging = false
    if (moved < 8) {
      const picked = onPick(e.clientX, e.clientY)
      const n = s.models.length
      if (picked >= 0 && n) {
        const curMod = ((Math.round(s.target) % n) + n) % n
        if (picked !== curMod) {
          let delta = picked - curMod
          if (delta > n / 2) delta -= n
          if (delta < -n / 2) delta += n
          setIdx(s.target + delta, e.clientX)
        } else if (s.open && s.kind === 'book') {
          const pages = s.models[curMod]?.bookPages
          if (pages && pages.spreadCount > 1) {
            const b = s.stage.getBoundingClientRect()
            const dir: -1 | 1 = e.clientX < b.left + b.width * 0.5 ? -1 : 1
            pages.startFlip(dir)
            s.flipT = 0.001
            s.flipDir = dir
            onGlitch()
            emitShelf('step', dir, e.clientX)
          } else {
            syncOpen(false, true, e.clientX)
          }
        } else {
          syncOpen(!s.open, true, e.clientX)
        }
      } else if (s.open && s.kind === 'book') {
        syncOpen(false, true, e.clientX)
      }
    } else {
      setIdx(s.pos + s.vel * 0.06, e.clientX)
    }
    if (s.stage.hasPointerCapture(e.pointerId)) s.stage.releasePointerCapture(e.pointerId)
    markDirty()
  }

  s.stage.addEventListener('pointerup', finish, { signal })
  s.stage.addEventListener('pointercancel', finish, { signal })
  s.stage.addEventListener(
    'pointerleave',
    () => {
      s.goalTx = s.goalTy = 0
      markDirty()
    },
    { signal, passive: true },
  )

  // Mouse wheel over the 3D stage cycles shelf items (vinyl / VHS / books) smoothly
  let wheelAcc = 0
  let lastWheelAt = 0
  let lastStepAt = 0
  s.stage.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey || e.metaKey) return
      if (s.open && s.kind === 'book') return
      const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX
      if (delta === 0) return
      e.preventDefault()
      e.stopPropagation()
      const now = performance.now()
      if (now - lastWheelAt > 240) wheelAcc = 0
      lastWheelAt = now
      wheelAcc += delta
      if (Math.abs(wheelAcc) >= 28 && now - lastStepAt > 120) {
        setIdx(s.target + (wheelAcc > 0 ? 1 : -1), e.clientX)
        wheelAcc = 0
        lastStepAt = now
      }
    },
    { signal, passive: false },
  )
}
