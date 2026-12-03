/**
 * media3d: three.js cassettes / records / books for `.shelf` lists (src/components/MediaShelf.astro), D-34.
 * The DOM list is the UI (selection = aria-expanded); this effect draws objects behind each `.slot` and renders on demand.
 */
import type { Effect } from '../types'
import type { Kind, Model } from './models'

type Renderer = ReturnType<typeof import('./scene').createShelfRenderer>
interface Obj {
  btn: HTMLButtonElement
  slot: HTMLElement
  kind: Kind
  model?: Model
  hover: boolean
  picked: boolean
  x: { h: number; s: number; tx: number; ty: number }
  v: { h: number; s: number; tx: number; ty: number }
  goal: { tx: number; ty: number }
}
const REST = { vhs: -0.55, vinyl: -0.35, book: 0.5 }
const FACE = { vhs: 0, vinyl: 0, book: 0.15 }
// arcmarumo motion: critically damped springs, omega 7 for the deck (select), faster for hover/tilt
const W = { h: 12, s: 7, tx: 10, ty: 10 }

// one renderer + one loop for every shelf on the page (each shelf is its own effect instance)
const objs = new Set<Obj>()
let r: Renderer | undefined
let loading: Promise<Renderer | undefined> | undefined
let off: (() => void) | undefined
let users = 0
let dirty = true
let lastY = -1

export default function media3d(): Effect {
  const mine: Obj[] = []
  let shelves: HTMLElement[] = []
  const ac = new AbortController()

  return {
    async mount(el, ctx) {
      shelves = el.matches('.shelf') ? [el] : [...el.querySelectorAll<HTMLElement>('.shelf')]
      const tilt = ctx.tier === 'full' && matchMedia('(hover: hover) and (pointer: fine)').matches
      for (const shelf of shelves)
        for (const btn of shelf.querySelectorAll<HTMLButtonElement>('button[data-item]')) {
          const slot = btn.querySelector<HTMLElement>('.slot')
          if (!slot) continue
          const z = { h: 0, s: 0, tx: 0, ty: 0 }
          const o: Obj = {
            btn,
            slot,
            kind: (shelf.dataset.media ?? 'vhs') as Kind,
            hover: false,
            picked: false,
            x: { ...z },
            v: { ...z },
            goal: { tx: 0, ty: 0 },
          }
          const on = (e: string, f: (ev: PointerEvent) => void) =>
            btn.addEventListener(e, f as EventListener, { signal: ac.signal, passive: true })
          on('pointerenter', () => (o.hover = true))
          on('pointerleave', () => {
            o.hover = false
            o.goal = { tx: 0, ty: 0 }
          })
          on('focus', () => (o.hover = true))
          on('blur', () => (o.hover = false))
          if (tilt)
            on('pointermove', (e) => {
              const b = slot.getBoundingClientRect()
              o.goal = { tx: ((e.clientX - b.left) / b.width) * 2 - 1, ty: ((e.clientY - b.top) / b.height) * 2 - 1 }
            })
          mine.push(o)
        }
      users++
      loading ??= import('./scene')
        .then(async ({ createShelfRenderer }) => {
          await document.fonts.ready
          return createShelfRenderer(ctx.tokens)
        })
        .catch((err) => {
          console.warn('media3d disabled:', err)
          return undefined
        })
      r = await loading
      if (!r || ac.signal.aborted) return
      for (const o of mine) {
        const li = o.btn.closest('li')
        objs.add(o)
        o.model = r.add(o.kind, {
          title: o.btn.dataset.title ?? '',
          sub: o.btn.querySelector('.c')?.textContent ?? '',
          signal: li?.dataset.tone === 'signal',
        })
      }
      for (const s of shelves) s.setAttribute('data-live', '')
      dirty = true
      if (off) return
      off = ctx.ticker.add((t, dt) => {
        if (!r) return
        const d = Math.min(dt, 0.1)
        let moving = dirty || scrollY !== lastY
        lastY = scrollY
        for (const o of objs) {
          const picked = o.btn.getAttribute('aria-expanded') === 'true'
          if (picked && !o.picked) ctx.field()?.glitch() // VCR "play": short tear across the field
          o.picked = picked
          const goal = { h: o.hover ? 1 : 0, s: picked ? 1 : 0, tx: o.goal.tx, ty: o.goal.ty }
          for (const k of ['h', 's', 'tx', 'ty'] as const) {
            const n = Math.ceil(d / 0.004)
            for (let i = 0; i < n; i++) {
              o.v[k] += (W[k] * W[k] * (goal[k] - o.x[k]) - 2 * W[k] * o.v[k]) * (d / n)
              o.x[k] += o.v[k] * (d / n)
            }
            if (Math.abs(o.v[k]) > 1e-3 || Math.abs(goal[k] - o.x[k]) > 1e-3) moving = true
          }
          const m = o.model
          if (!m) continue
          const { h, s, tx, ty } = o.x
          m.root.position.set(o.kind === 'vinyl' ? -0.4 * s : 0, 0.12 * h, 0.6 * s)
          m.root.rotation.set(0.12 - ty * 0.2 * h, REST[o.kind] + (FACE[o.kind] - REST[o.kind]) * s + tx * 0.3 * h, 0)
          if (s > 0.01) moving = true
          for (const p of m.spin) p.rotation.z -= d * (o.kind === 'vinyl' ? 3.5 : 2.4) * s
          if (m.slide) m.slide.position.x = 0.12 + 0.8 * s
          if (m.hinge) m.hinge.rotation.y = -1.9 * s
        }
        if (!moving) return // render on demand, like arcmarumo's frameloop "demand"
        dirty = false
        const vh = innerHeight
        r.render(
          [...objs].flatMap((o) => {
            const rect = o.slot.getBoundingClientRect()
            return o.model && rect.bottom > 0 && rect.top < vh ? [{ model: o.model, rect }] : []
          }),
          t / 1000,
        )
      })
    },
    resume() {
      dirty = true
    },
    destroy() {
      ac.abort()
      for (const o of mine) {
        objs.delete(o)
        if (o.model) o.model.root.removeFromParent()
      }
      for (const s of shelves) s.removeAttribute('data-live')
      if (--users > 0) return
      off?.()
      off = undefined
      r?.dispose()
      r = undefined
      loading = undefined
    },
  }
}
