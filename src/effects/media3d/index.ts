/**
 * media3d: arcmarumo-style 3D arc fan carousel for VHS, vinyl and books (D-34).
 * Renders each visible shelf's items into one shared 3D viewport with spring scrub and center inspect motion.
 */
import { groove } from '../../lib/groove'
import type { Effect } from '../types'
import { bindCarousel, clamp, clipFor, type ShelfState } from './input'
import type { Kind } from './models'
import type { StageDraw } from './scene'

type Renderer = ReturnType<typeof import('./scene').createShelfRenderer>

const smoothEdge = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}

const shelves = new Set<ShelfState>()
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
  const mine: ShelfState[] = []
  const ac = new AbortController()
  let ro: ResizeObserver | undefined

  return {
    async mount(el, ctx) {
      const roots = el.matches('.shelf') ? [el] : [...el.querySelectorAll<HTMLElement>('.shelf')]
      const tilt = ctx.tier === 'full' && matchMedia('(hover: hover) and (pointer: fine)').matches
      const hudH = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hud-h')) || 40
      ro = new ResizeObserver(markDirty)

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

      const renderer = r
      for (const shelf of roots) {
        const stage = shelf.querySelector<HTMLElement>('[data-carousel-stage]')
        if (!stage) continue
        ro.observe(shelf)
        const kind = (shelf.dataset.media ?? 'vhs') as Kind
        const models = [...shelf.querySelectorAll<HTMLElement>('li[data-item]')].map((li) =>
          renderer.add(
            kind,
            {
              id: li.dataset.item ?? '',
              title: li.dataset.title ?? '',
              sub: li.dataset.sub ?? '',
              note: li.dataset.note || undefined,
              signal: li.dataset.tone === 'signal',
              cover: li.dataset.cover || undefined,
            },
            markDirty,
          ),
        )
        const initIdx = Number(shelf.dataset.active || 0)
        const st: ShelfState = {
          shelf,
          stage,
          kind,
          models,
          active: true,
          rect: null,
          clip: null,
          target: initIdx,
          pos: initIdx,
          vel: 0,
          open: false,
          openX: 0,
          openV: 0,
          tx: 0,
          ty: 0,
          goalTx: 0,
          goalTy: 0,
          dragging: false,
        }
        bindCarousel(st, tilt, ac.signal, markDirty, () => ctx.field()?.glitch())
        mine.push(st)
        shelves.add(st)
        shelf.setAttribute('data-live', '')
      }
      dirty = true
      if (off) return

      off = ctx.ticker.add(
        (_t, dt) => {
          if (!r) return
          const d = Math.min(dt, 0.1)
          const refreshGeom = dirty
          let moving = dirty
          const draws: StageDraw[] = []

          for (const s of shelves) {
            if (!s.active || !s.models.length) continue
            if (refreshGeom || !s.rect || !s.clip) {
              s.rect = s.stage.getBoundingClientRect()
              s.clip = clipFor(s.stage, hudH)
            }
            const rect = s.rect
            const clip = s.clip
            if (rect.right <= clip.l || rect.left >= clip.r || rect.bottom <= clip.t || rect.top >= clip.b) continue

            // Critically damped carousel spring (omega 9) + open spring (omega 8)
            const n = Math.ceil(d / 0.004)
            const h = d / n
            if (!s.dragging) {
              for (let i = 0; i < n; i++) {
                s.vel += (81 * (s.target - s.pos) - 18 * s.vel) * h
                s.pos += s.vel * h
              }
              if (Math.abs(s.vel) > 1e-3 || Math.abs(s.target - s.pos) > 1e-3) moving = true
            } else moving = true

            const openGoal = s.open ? 1 : 0
            for (let i = 0; i < n; i++) {
              s.openV += (64 * (openGoal - s.openX) - 16 * s.openV) * h
              s.openX += s.openV * h
            }
            if (Math.abs(s.openV) > 1e-3 || Math.abs(openGoal - s.openX) > 1e-3) moving = true

            const tk = 1 - Math.exp(-d * 10)
            s.tx += (s.goalTx - s.tx) * tk
            s.ty += (s.goalTy - s.ty) * tk
            if (Math.abs(s.goalTx - s.tx) > 1e-3 || Math.abs(s.goalTy - s.ty) > 1e-3) moving = true

            const visibleModels = []
            const total = s.models.length
            const maxSpan = total <= 4 ? 2.02 : 3.35
            const fadeStart = total <= 4 ? 1.35 : 2.3
            for (let i = 0; i < total; i++) {
              const m = s.models[i]
              if (!m) continue
              let offIdx = (((i - s.pos) % total) + total) % total
              if (offIdx > total / 2) offIdx -= total
              const absO = Math.abs(offIdx)
              const edgeScale = 1 - smoothEdge(fadeStart, maxSpan, absO)
              if (edgeScale <= 0.02) continue

              const focus = clamp(1 - absO, 0, 1)
              const sign = Math.sign(offIdx)
              let x = 0
              let y = 0
              let z = 0
              let rotX = 0.06 - s.ty * 0.24 * focus
              let rotY = 0
              let rotZ = 0

              if (s.kind === 'vinyl') {
                // Arcmarumo fan arc: upright center, angled sleeves curving down & back
                x = offIdx * 2.15 - 0.16 * focus
                y = -(absO ** 1.65) * 0.22 + 0.14 * focus
                z = -absO * 1.05 + 0.72 * focus + 0.35 * s.openX * focus
                rotZ = -offIdx * 0.14
                rotY = -offIdx * 0.18 + s.tx * 0.38 * focus
              } else if (s.kind === 'vhs') {
                // Video-store angled tape rack: side tapes turn 55° into depth, center flips face-on & lifts
                x = offIdx * 1.95
                y = 0.22 * focus - absO * 0.1
                z = -absO * 1.35 + 0.9 * focus + 0.45 * s.openX * focus
                rotY = -sign * 0.92 * (1 - focus) + s.tx * 0.38 * focus
                rotZ = -offIdx * 0.05
                rotX = 0.08 - 0.06 * focus - s.ty * 0.24 * focus
              } else {
                // Library shelf: side books stand upright spine-out; center pulls off shelf, turns face-on & opens
                x = offIdx * 1.15 + sign * 0.48 * (1 - focus)
                y = 0.16 * focus
                z = -absO * 0.45 + 1.45 * focus + 0.3 * s.openX * focus
                rotY = 1.48 * (1 - focus) + 0.1 * focus + s.tx * 0.36 * focus
                rotZ = 0
              }

              m.root.position.set(x, y, z)
              m.root.rotation.set(rotX, rotY, rotZ)
              m.root.scale.setScalar((1 + 0.14 * focus) * edgeScale)

              // Center mechanical animation
              if (focus > 0.35 && m.spin.length) {
                const rate = s.kind === 'vinyl' ? 1.6 + groove.rate * 2.2 : 1.9
                m.spin.forEach((p, idx) => {
                  p.rotation.z -= d * rate * focus * (m.spinRates[idx] ?? 1)
                })
                moving = true
              }
              if (m.slide) m.slide.position.x = 0.22 + 0.42 * focus + 0.22 * s.openX * focus
              if (m.hinge) m.hinge.rotation.y = (-0.28 * focus - 1.55 * s.openX * focus) * focus

              visibleModels.push(m)
            }
            draws.push({ models: visibleModels, rect, clip })
          }

          if (!moving) return
          dirty = false
          r.render(draws)
        },
        { fps: 30 },
      )
    },
    pause() {
      for (const s of mine) s.active = false
      dirty = true
    },
    resume() {
      for (const s of mine) s.active = true
      dirty = true
    },
    destroy() {
      ac.abort()
      ro?.disconnect()
      for (const s of mine) {
        shelves.delete(s)
        s.shelf.removeAttribute('data-live')
        for (const m of s.models) {
          m.root.removeFromParent()
          m.dispose()
        }
      }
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
