/**
 * media3d: three.js cassettes / records / books for `.shelf` lists (src/components/MediaShelf.astro), D-34.
 * The DOM list is the UI (selection = aria-expanded); this effect draws objects behind each `.slot` and renders on demand.
 */
import { groove } from '../../lib/groove'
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
  ptr: { x: number; y: number } | null
}
const REST = { vhs: -0.55, vinyl: -0.35, book: 0.5 }
const FACE = { vhs: 0, vinyl: 0, book: 0.15 }
// select stays critically damped. hover lift is critical and quicker. tilt is slightly underdamped (1.35 * w).
const W = { h: 18, s: 7, tx: 26, ty: 26 }
const Z = { h: 2, s: 2, tx: 1.35, ty: 1.35 }
const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n))

// one renderer + one loop for every shelf on the page (each shelf is its own effect instance)
const objs = new Set<Obj>()
let r: Renderer | undefined
let loading: Promise<Renderer | undefined> | undefined
let off: (() => void) | undefined
let users = 0
let dirty = true
let lastX = -1
let lastY = -1
let lastMX = -1
let lastMY = -1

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
            ptr: null,
          }
          const on = (e: string, f: (ev: PointerEvent) => void) =>
            btn.addEventListener(e, f as EventListener, { signal: ac.signal, passive: true })
          const rest = () => {
            o.hover = false
            o.goal = { tx: 0, ty: 0 }
            o.ptr = null
          }
          on('pointerenter', () => (o.hover = true))
          on('pointerleave', rest)
          on('focus', () => (o.hover = true))
          on('blur', rest)
          if (tilt)
            on('pointermove', (e) => {
              const b = slot.getBoundingClientRect()
              if (b.width > 0 && b.height > 0) {
                if (o.ptr) {
                  const dx = clamp(((e.clientX - o.ptr.x) / b.width) * 2, -1.2, 1.2)
                  const dy = clamp(((e.clientY - o.ptr.y) / b.height) * 2, -1.2, 1.2)
                  o.v.tx = clamp(o.v.tx + dx * 28, -40, 40)
                  o.v.ty = clamp(o.v.ty + dy * 28, -40, 40)
                }
                o.ptr = { x: e.clientX, y: e.clientY }
                o.goal = {
                  tx: clamp(((e.clientX - b.left) / b.width) * 2 - 1, -1.2, 1.2),
                  ty: clamp(((e.clientY - b.top) / b.height) * 2 - 1, -1.2, 1.2),
                }
              }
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
        const main = document.querySelector<HTMLElement>('main#main')
        const mx = main?.scrollLeft ?? 0
        const my = main?.scrollTop ?? 0
        if (scrollX !== lastX || scrollY !== lastY || mx !== lastMX || my !== lastMY) dirty = true
        lastX = scrollX
        lastY = scrollY
        lastMX = mx
        lastMY = my
        let moving = dirty
        for (const o of objs) {
          const picked = o.btn.getAttribute('aria-expanded') === 'true'
          if (picked && !o.picked) ctx.field()?.glitch() // shelf select: short tear across the field
          o.picked = picked
          // tilt tracks the pointer immediately; leaving (hover false) springs tx/ty back to 0
          const goal = {
            h: o.hover ? 1 : 0,
            s: picked ? 1 : 0,
            tx: o.hover ? o.goal.tx : 0,
            ty: o.hover ? o.goal.ty : 0,
          }
          for (const k of ['h', 's', 'tx', 'ty'] as const) {
            const n = Math.ceil(d / 0.004)
            for (let i = 0; i < n; i++) {
              o.v[k] += (W[k] * W[k] * (goal[k] - o.x[k]) - Z[k] * W[k] * o.v[k]) * (d / n)
              o.x[k] += o.v[k] * (d / n)
            }
            if (Math.abs(o.v[k]) > 1e-3 || Math.abs(goal[k] - o.x[k]) > 1e-3) moving = true
          }
          const m = o.model
          if (!m) continue
          const { h, s, tx, ty } = o.x
          m.root.position.set(o.kind === 'vinyl' ? -0.4 * s : 0, 0.12 * h, 0.6 * s)
          m.root.rotation.set(0.12 - ty * 0.35, REST[o.kind] + (FACE[o.kind] - REST[o.kind]) * s + tx * 0.55, tx * 0.12)
          if (s > 0.01) moving = true
          const spinning = o.kind === 'vinyl' ? o.hover || s > 0.01 : s > 0.01
          const rate = o.kind === 'vinyl' ? 2 + groove.rate * 2.6 : 2.4
          if (spinning) {
            for (const p of m.spin) p.rotation.z -= d * rate * (o.kind === 'vinyl' ? 1 : s)
            moving = true
          }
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
