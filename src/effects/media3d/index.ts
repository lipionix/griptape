/**
 * media3d: low-poly VHS / vinyl / books for `.shelf` lists (src/components/MediaShelf.astro).
 * The DOM list is the UI (selection = aria-expanded); this effect only draws objects into the field behind each `.slot`.
 */
import type { FieldView } from '../../lib/field'
import type { Effect } from '../types'
import { createRenderer, type Kind, type Pose } from './render'

interface Obj {
  btn: HTMLButtonElement
  slot: HTMLElement
  pose: Pose
  hover: boolean
  v: { h: number; s: number; tx: number; ty: number }
  goal: { tx: number; ty: number }
}

const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7) / 9973

/** Critically damped spring step (substepped: stable at any frame rate). */
function spring(x: number, v: number, goal: number, w: number, dt: number): [number, number] {
  const n = Math.ceil(dt / 0.004)
  const h = dt / n
  for (let i = 0; i < n; i++) {
    v += (w * w * (goal - x) - 2 * w * v) * h
    x += v * h
  }
  return [x, v]
}

export default function media3d(): Effect {
  let objs: Obj[] = []
  let shelves: HTMLElement[] = []
  let off: (() => void) | undefined
  let remove: (() => void) | undefined
  let host: unknown
  let renderer: ReturnType<typeof createRenderer> | undefined
  let paused = false
  const ac = new AbortController()

  return {
    mount(el, ctx) {
      shelves = el.matches('.shelf') ? [el] : [...el.querySelectorAll<HTMLElement>('.shelf')]
      const tilt = ctx.tier === 'full' && matchMedia('(hover: hover) and (pointer: fine)').matches
      const W = ctx.tier === 'full' ? 9 : 14 // select spring: ~700 ms full, shorter on lite
      for (const shelf of shelves)
        for (const btn of shelf.querySelectorAll<HTMLButtonElement>('button[data-item]')) {
          const slot = btn.querySelector<HTMLElement>('.slot')
          if (!slot) continue
          const kind = (shelf.dataset.media ?? 'vhs') as Kind
          const signal = btn.closest('li')?.dataset.tone === 'signal'
          const o: Obj = {
            btn,
            slot,
            pose: { kind, h: 0, s: 0, tx: 0, ty: 0, spin: 0, signal, seed: hash(btn.dataset.item ?? '') },
            hover: false,
            v: { h: 0, s: 0, tx: 0, ty: 0 },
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
              const r = slot.getBoundingClientRect()
              o.goal = { tx: ((e.clientX - r.left) / r.width) * 2 - 1, ty: ((e.clientY - r.top) / r.height) * 2 - 1 }
            })
          objs.push(o)
        }

      const layer = {
        draw: (v: FieldView) => {
          if (paused) return
          if (renderer?.gl !== v.gl) {
            renderer?.dispose()
            renderer = createRenderer(v.gl)
          }
          const vh = innerHeight
          const live = objs.flatMap((o) => {
            const rect = o.slot.getBoundingClientRect()
            return rect.bottom < 0 || rect.top > vh ? [] : [{ rect, pose: o.pose }]
          })
          renderer.draw(v, live)
        },
      }

      off = ctx.ticker.add((_t, dt) => {
        const field = ctx.field()
        if (field !== host) {
          remove?.()
          host = field
          remove = field?.addLayer(layer)
          for (const s of shelves) s.toggleAttribute('data-live', !!field)
        }
        if (paused || !field) return
        const d = Math.min(dt, 0.1)
        for (const o of objs) {
          const p = o.pose
          ;[p.h, o.v.h] = spring(p.h, o.v.h, o.hover ? 1 : 0, 16, d)
          ;[p.s, o.v.s] = spring(p.s, o.v.s, o.btn.getAttribute('aria-expanded') === 'true' ? 1 : 0, W, d)
          ;[p.tx, o.v.tx] = spring(p.tx, o.v.tx, o.goal.tx, 14, d)
          ;[p.ty, o.v.ty] = spring(p.ty, o.v.ty, o.goal.ty, 14, d)
          if (p.kind === 'vinyl') p.spin -= d * 3.5 * p.s // ~33 rpm, constant speed
        }
      })
    },
    pause() {
      paused = true
    },
    resume() {
      paused = false
    },
    destroy() {
      off?.()
      remove?.()
      renderer?.dispose()
      ac.abort()
      for (const s of shelves) s.removeAttribute('data-live')
      objs = []
    },
  }
}
