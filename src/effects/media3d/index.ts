/**
 * media3d: three.js cassettes / records / books for `.shelf` lists (D-34).
 * Renders objects into shelf `.slot`s and moves the selected item into `.panel .stage-slot` for orbit inspection.
 */
import { groove } from '../../lib/groove'
import type { Effect } from '../types'
import { bindSlot, bindStage, clipFor, type Obj } from './input'
import type { Kind } from './models'
import type { DrawItem } from './scene'

type Renderer = ReturnType<typeof import('./scene').createShelfRenderer>

const REST: Record<Kind, number> = { vhs: -0.42, vinyl: -0.28, book: 0.52 }
const FACE: Record<Kind, number> = { vhs: 0.08, vinyl: -0.1, book: 0.12 }
const W = { h: 18, s: 7, tx: 24, ty: 24, ox: 14, oy: 14 }
const Z = { h: 2, s: 2, tx: 1.4, ty: 1.4, ox: 2, oy: 2 }

const objs = new Set<Obj>()
let r: Renderer | undefined
let loading: Promise<Renderer | undefined> | undefined
let off: (() => void) | undefined
let stopGlobal: (() => void) | undefined
let users = 0
let dirty = true

const markDirty = () => {
  dirty = true
}

function bindGlobalListeners() {
  if (stopGlobal) return
  document.addEventListener('scroll', markDirty, { capture: true, passive: true })
  addEventListener('resize', markDirty, { passive: true })
  stopGlobal = () => {
    document.removeEventListener('scroll', markDirty, { capture: true })
    removeEventListener('resize', markDirty)
    stopGlobal = undefined
  }
}

export default function media3d(): Effect {
  const mine: Obj[] = []
  let shelves: HTMLElement[] = []
  const ac = new AbortController()
  let ro: ResizeObserver | undefined

  return {
    async mount(el, ctx) {
      shelves = el.matches('.shelf') ? [el] : [...el.querySelectorAll<HTMLElement>('.shelf')]
      const tilt = ctx.tier === 'full' && matchMedia('(hover: hover) and (pointer: fine)').matches
      const hudH = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hud-h')) || 40
      ro = new ResizeObserver(markDirty)

      for (const shelf of shelves) {
        ro.observe(shelf)
        const row = shelf.querySelector<HTMLElement>('.row')
        const stage = shelf.querySelector<HTMLElement>('.stage-slot')
        if (stage && tilt) bindStage(stage, shelf, mine, ac.signal, markDirty)

        for (const btn of shelf.querySelectorAll<HTMLButtonElement>('button[data-item]')) {
          const slot = btn.querySelector<HTMLElement>('.slot')
          if (!slot) continue
          const z = { h: 0, s: 0, tx: 0, ty: 0, ox: 0, oy: 0 }
          const o: Obj = {
            shelf,
            row,
            stage,
            btn,
            slot,
            kind: (shelf.dataset.media ?? 'vhs') as Kind,
            active: true,
            hover: false,
            picked: false,
            x: { ...z },
            v: { ...z },
            goal: { tx: 0, ty: 0, ox: 0, oy: 0 },
            ptr: null,
          }
          bindSlot(o, tilt, ac.signal, markDirty)
          mine.push(o)
        }
      }

      users++
      bindGlobalListeners()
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
        const noteEl = o.shelf.querySelector<HTMLElement>(`[data-for="${o.btn.dataset.item}"] [data-note]`)
        objs.add(o)
        o.model = r.add(o.kind, {
          id: o.btn.dataset.item ?? '',
          title: o.btn.dataset.title ?? '',
          sub: o.btn.querySelector('.c')?.textContent ?? '',
          note: noteEl?.textContent?.trim(),
          signal: li?.dataset.tone === 'signal',
        })
      }
      for (const s of shelves) s.setAttribute('data-live', '')
      dirty = true
      if (off) return

      off = ctx.ticker.add((_t, dt) => {
        if (!r) return
        const d = Math.min(dt, 0.1)
        let moving = dirty
        const draw: DrawItem[] = []

        for (const o of objs) {
          if (!o.active || !o.model) continue
          const picked = o.btn.getAttribute('aria-expanded') === 'true'
          if (picked !== o.picked) {
            if (picked) ctx.field()?.glitch()
            o.goal.ox = 0
            o.goal.oy = 0
            moving = true
          }
          o.picked = picked

          const targetEl = picked && o.stage && !o.stage.closest('[hidden]') ? o.stage : o.slot
          const rect = targetEl.getBoundingClientRect()
          const clip = clipFor(targetEl, hudH)
          if (rect.right <= clip.l || rect.left >= clip.r || rect.bottom <= clip.t || rect.top >= clip.b) continue

          const goal = {
            h: o.hover && !picked ? 1 : 0,
            s: picked ? 1 : 0,
            tx: o.hover || picked ? o.goal.tx : 0,
            ty: o.hover || picked ? o.goal.ty : 0,
            ox: picked ? o.goal.ox : 0,
            oy: picked ? o.goal.oy : 0,
          }
          for (const k of ['h', 's', 'tx', 'ty', 'ox', 'oy'] as const) {
            const n = Math.ceil(d / 0.004)
            for (let i = 0; i < n; i++) {
              o.v[k] += (W[k] * W[k] * (goal[k] - o.x[k]) - Z[k] * W[k] * o.v[k]) * (d / n)
              o.x[k] += o.v[k] * (d / n)
            }
            if (Math.abs(o.v[k]) > 1e-3 || Math.abs(goal[k] - o.x[k]) > 1e-3) moving = true
          }

          const m = o.model
          const { h, s, tx, ty, ox, oy } = o.x
          const posX = o.kind === 'vinyl' ? -0.18 * s : o.kind === 'book' ? 0.22 * s : 0
          m.root.position.set(posX, 0.08 * h, 0.25 * s)
          m.root.rotation.set(
            0.12 - ty * 0.32 + oy,
            REST[o.kind] + (FACE[o.kind] - REST[o.kind]) * s + tx * 0.48 + ox,
            tx * 0.08,
          )
          const spinning = o.kind === 'vinyl' ? o.hover || s > 0.02 : s > 0.02
          if (spinning) {
            const base = o.kind === 'vinyl' ? 1.8 + groove.rate * 2.4 : 2.2 * s
            m.spin.forEach((p, idx) => {
              p.rotation.z -= d * base * (m.spinRates[idx] ?? 1)
            })
            moving = true
          }
          if (m.slide) m.slide.position.x = 0.22 + 0.56 * s
          if (m.hinge) m.hinge.rotation.y = -1.85 * s

          draw.push({ model: m, rect, clip, zoom: picked ? (o.kind === 'book' ? 0.96 : 1.08) : 1 })
        }

        if (!moving) return
        dirty = false
        r.render(draw)
      })
    },
    pause() {
      for (const o of mine) o.active = false
      dirty = true
    },
    resume() {
      for (const o of mine) o.active = true
      dirty = true
    },
    destroy() {
      ac.abort()
      ro?.disconnect()
      for (const o of mine) {
        objs.delete(o)
        if (o.model) {
          o.model.root.removeFromParent()
          o.model.dispose()
        }
      }
      for (const s of shelves) s.removeAttribute('data-live')
      if (--users > 0) return
      stopGlobal?.()
      off?.()
      off = undefined
      r?.dispose()
      r = undefined
      loading = undefined
    },
  }
}
