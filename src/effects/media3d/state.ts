/** Shelf state types, ancestor scroll-clip math, and open/index synchronization for media3d. */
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

export const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n))

export const createShelfState = (
  shelf: HTMLElement,
  stage: HTMLElement,
  kind: Kind,
  models: Model[],
  initIdx: number,
): ShelfState => ({
  shelf,
  stage,
  kind,
  models,
  rect: null,
  clip: null,
  target: initIdx,
  pos: initIdx,
  vel: 0,
  open: false,
  openX: 0,
  openV: 0,
  flipT: 0,
  flipDir: 1,
  tx: 0,
  ty: 0,
  goalTx: 0,
  goalTy: 0,
  dragging: false,
})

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

export function bindShelfActions(s: ShelfState, signal: AbortSignal, markDirty: () => void, onGlitch: () => void) {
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
    s.shelf.addEventListener(
      'shelf:flip',
      (e) => {
        if (!s.open || s.flipT > 0) return
        const n = s.models.length
        if (!n) return
        const idx = ((Math.round(s.target) % n) + n) % n
        const pages = s.models[idx]?.bookPages
        if (!pages || pages.spreadCount <= 1) return
        const dir: -1 | 1 = (e as CustomEvent<number>).detail < 0 ? -1 : 1
        pages.startFlip(dir)
        s.flipT = 0.001
        s.flipDir = dir
        onGlitch()
        emitShelf('step', dir)
        markDirty()
      },
      { signal },
    )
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

  return { emitShelf, syncOpen, setIdx }
}
