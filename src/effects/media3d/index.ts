/**
 * media3d: arcmarumo-style 3D arc fan carousel for VHS, vinyl and books (D-34).
 * Renders each visible shelf's items into one shared 3D viewport with spring scrub and center inspect motion.
 */
import { groove } from '../../lib/program'
import { layoutRect } from '../../lib/rect'
import type { Effect } from '../types'
import type { ShelfState } from './input'
import type { Kind, Label } from './models'
import type { StageDraw } from './scene'

type SceneMod = typeof import('./scene')
type Renderer = ReturnType<SceneMod['createShelfRenderer']>

const toDraw = (s: ShelfState, mod: SceneMod, hudH: number, d: number): StageDraw => ({
  kind: s.kind,
  models: s.models,
  rect: s.rect ?? layoutRect(s.stage),
  clip: s.clip ?? mod.clipFor(s.stage, hudH),
  pos: s.pos,
  openX: s.openX,
  tx: s.tx,
  ty: s.ty,
  d,
  grooveRate: groove.rate,
  flipT: s.flipT,
  flipDir: s.flipDir,
})

const shelves = new Set<ShelfState>()
let r: Renderer | undefined
let sm: SceneMod | undefined
let loading: Promise<[SceneMod, Renderer] | undefined> | undefined
let off: (() => void) | undefined
let stopGlobal: (() => void) | undefined
let users = 0
let dirty = true
let layoutDirty = true
let cachedHudH = 40

const markDirty = () => {
  dirty = true
}
const markLayoutDirty = () => {
  dirty = true
  layoutDirty = true
}

function warmCovers(s: ShelfState, radius: number) {
  const total = s.models.length
  if (!total) return
  const center = ((Math.round(s.target) % total) + total) % total
  s.models[center]?.loadCover()
  for (let step = 1; step <= radius; step++) {
    s.models[(center + step) % total]?.loadCover()
    s.models[(center - step + total) % total]?.loadCover()
  }
}

function flush(dt: number) {
  if (!r || !sm) return
  const d = Math.min(dt, 0.1)
  let moving = dirty
  const draws: StageDraw[] = []

  const needLayout = layoutDirty
  layoutDirty = false
  for (const s of shelves) {
    if (!s.models.length) continue
    if (needLayout || !s.rect || !s.clip) {
      s.rect = layoutRect(s.stage)
      s.clip = sm.clipFor(s.stage, cachedHudH)
    }
    const { rect, clip } = s
    if (rect.right <= clip.l || rect.left >= clip.r || rect.bottom <= clip.t || rect.top >= clip.b) continue
    warmCovers(s, 3)

    const n = Math.ceil(d / 0.004)
    const h = n ? d / n : 0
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

    if (s.flipT > 0) {
      s.flipT += d * 2.4
      if (s.flipT >= 1) {
        s.flipT = 0
        const total = s.models.length
        const idx = total ? ((Math.round(s.target) % total) + total) % total : -1
        s.models[idx]?.bookPages?.finishFlip()
      }
      moving = true
    }

    if (s.kind !== 'book') moving = true
    draws.push(toDraw(s, sm, cachedHudH, d))
  }

  if (moving) dirty = r.render(draws)
}

const readLabel = (li: HTMLElement): Label => ({
  id: li.dataset.item ?? '',
  title: li.dataset.title ?? '',
  sub: li.dataset.sub ?? '',
  note: li.dataset.note || undefined,
  signal: li.dataset.tone === 'signal',
  cover: li.dataset.cover || undefined,
  pages: li.dataset.pages ? Number(li.dataset.pages) : undefined,
  pagesLabel: li.dataset.pagesLabel || undefined,
  year: li.dataset.year || undefined,
  quotes: li.dataset.quotes ? (JSON.parse(li.dataset.quotes) as [string, string][]) : undefined,
})

const onJump = () => {
  markLayoutDirty()
  flush(0)
}

const onLangChanged = () => {
  if (!r) return
  const renderer = r
  for (const s of shelves) {
    const spreadIndices = s.models.map((m) => m.bookPages?.spreadIdx ?? 0)
    for (const m of s.models) {
      m.root.removeFromParent()
      m.dispose()
    }
    const lis = [...s.shelf.querySelectorAll<HTMLElement>('li[data-item]')]
    const total = lis.length
    const activeIdx = total ? ((Math.round(s.target) % total) + total) % total : -1
    s.models = lis.map((li, i) => {
      const m = renderer.add(s.kind, readLabel(li), markDirty)
      const prevSpread = spreadIndices[i] ?? 0
      const isOpenActive = s.open && i === activeIdx
      if ((prevSpread > 0 || isOpenActive) && m.bookPages) m.bookPages.draw(prevSpread)
      return m
    })
  }
  markDirty()
  flush(0)
}

function bindGlobalListeners() {
  if (stopGlobal) return
  document.addEventListener('scroll', markLayoutDirty, { capture: true, passive: true })
  addEventListener('resize', markLayoutDirty, { passive: true })
  addEventListener('tv:jump', onJump)
  addEventListener('lang:changed', onLangChanged)
  stopGlobal = () => {
    document.removeEventListener('scroll', markLayoutDirty, { capture: true })
    removeEventListener('resize', markLayoutDirty)
    removeEventListener('tv:jump', onJump)
    removeEventListener('lang:changed', onLangChanged)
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
      if (!ctx.webgl) {
        for (const shelf of roots) shelf.setAttribute('data-fallback', '')
        return
      }
      const tilt = ctx.tier === 'full' && matchMedia('(hover: hover) and (pointer: fine)').matches
      cachedHudH = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hud-h')) || 40
      ro = new ResizeObserver(markLayoutDirty)

      users++
      bindGlobalListeners()
      loading ??= import('./scene')
        .then(async (m) => {
          await document.fonts.ready
          return [m, m.createShelfRenderer(ctx.tokens)] as [SceneMod, Renderer]
        })
        .catch((err) => {
          console.warn('media3d disabled:', err)
          return undefined
        })
      const loaded = await loading
      if (ac.signal.aborted) return
      if (!loaded) {
        for (const shelf of roots) shelf.setAttribute('data-fallback', '')
        return
      }
      ;[sm, r] = loaded
      const mod = sm
      const renderer = r
      for (const shelf of roots) {
        const stage = shelf.querySelector<HTMLElement>('[data-carousel-stage]')
        if (!stage) continue
        ro.observe(shelf)
        const kind = (shelf.dataset.media ?? 'vhs') as Kind
        const models = [...shelf.querySelectorAll<HTMLElement>('li[data-item]')].map((li) =>
          renderer.add(kind, readLabel(li), markDirty),
        )
        const initIdx = Number(shelf.dataset.active || 0)
        const st: ShelfState = {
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
        }
        mod.bindCarousel(
          st,
          tilt,
          ac.signal,
          markDirty,
          () => ctx.field()?.glitch(),
          (x, y) => renderer.pick(toDraw(st, mod, cachedHudH, 0), x, y),
        )
        mine.push(st)
        shelves.add(st)
        warmCovers(st, 0)
      }
      markLayoutDirty()
      flush(0)
      for (const st of mine) st.shelf.setAttribute('data-live', '')
      if (off) return

      off = ctx.ticker.add((_t, dt) => flush(dt), { fps: 30 })
    },
    pause() {
      for (const s of mine) {
        if (s.open) {
          s.open = false
          s.shelf.dataset.open = 'false'
          s.shelf.dispatchEvent(
            new CustomEvent('shelf:play', {
              bubbles: true,
              detail: { kind: s.kind, index: Math.round(s.target), id: '', playing: false },
            }),
          )
        }
      }
      dirty = true
    },
    resume() {
      markLayoutDirty()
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
      sm = undefined
      loading = undefined
    },
  }
}
