/** Omarchy-style click-origin pixel etch & hover micro-sparkle using native Handjet ASCII glyphs (zero layout shift). */
import { ticker } from '../lib/ticker'

// Native ASCII glyphs present in Handjet & Geist Mono so font-fallback never changes line-height or width
const PALETTES = ['#/+*=:.-', '01/_#+=:', 'X*+=-:.|'] as const
const SELECTOR = 'h1.name, .strip .h2, [data-mask], [data-etch], .card-title, .pt'
const DURATION = 0.52

interface Job {
  el: HTMLElement
  orig: string
  origin: number
  palette: string
  t: number
  echo: boolean
}

interface HoverState {
  orig: string
  timer: number
}

export function initEtch(enabled: () => boolean): () => void {
  const jobs = new Map<HTMLElement, Job>()
  const hovers = new Map<HTMLElement, HoverState>()
  let stopTick: (() => void) | undefined
  let mode = 0
  let lastHoverAt = 0

  const cancelHover = (el: HTMLElement): string | undefined => {
    const h = hovers.get(el)
    if (!h) return undefined
    clearTimeout(h.timer)
    hovers.delete(el)
    return h.orig
  }

  const restoreAll = () => {
    for (const [el, h] of hovers) {
      clearTimeout(h.timer)
      el.textContent = h.orig
    }
    hovers.clear()
    for (const [el, job] of jobs) {
      el.textContent = job.orig
      el.removeAttribute('data-etching')
    }
    jobs.clear()
    stopTick?.()
    stopTick = undefined
  }

  const ensureTick = () => {
    if (stopTick) return
    stopTick = ticker.add(
      (_t, dt) => {
        for (const [el, job] of jobs) {
          job.t += Math.min(dt, 0.05)
          const p = job.t / DURATION
          if (p >= 1) {
            el.textContent = job.orig
            el.removeAttribute('data-etching')
            jobs.delete(el)
            continue
          }
          el.setAttribute('data-etching', p < 0.34 ? 'hot' : 'cool')
          const chars = [...job.orig]
          const maxDist = Math.max(job.origin, chars.length - 1 - job.origin, 1)
          const wave1 = p * (maxDist + 7)
          const wave2 = job.echo ? (p - 0.18) * (maxDist + 5) : -99
          const pal = job.palette
          let out = ''
          for (let i = 0; i < chars.length; i++) {
            const ch = chars[i] ?? ''
            if (ch === ' ' || ch === '\u00A0') {
              out += ch
              continue
            }
            const dist = Math.abs(i - job.origin)
            const l1 = wave1 - dist
            const l2 = wave2 - dist
            const in1 = l1 > 0 && l1 < 4.6
            const in2 = l2 > 0 && l2 < 2.2
            if (in1 || in2) {
              const span = in1 ? l1 / 4.6 : l2 / 2.2
              const idx = Math.min(pal.length - 1, Math.floor(span * pal.length))
              const jitter = (Math.floor(job.t * 42) + i * 5) % 3
              out += pal[Math.min(pal.length - 1, idx + jitter)] ?? '#'
            } else {
              out += ch
            }
          }
          el.textContent = out
        }
        if (!jobs.size) {
          stopTick?.()
          stopTick = undefined
        }
      },
      { fps: 30, priority: 8 },
    )
  }

  const trigger = (el: HTMLElement, clickX?: number, clickY?: number, echo = true) => {
    if (!enabled() || el.childElementCount > 0) return
    const hoverOrig = cancelHover(el)
    const existing = jobs.get(el)
    const orig = existing ? existing.orig : (hoverOrig ?? el.textContent ?? '')
    if (!orig.trim()) return

    let origin = Math.floor(orig.length / 2)
    let vx = 0
    let vy = 0
    if (clickX != null) {
      const r = el.getBoundingClientRect()
      if (r.width > 0) {
        const rx = Math.max(0, Math.min(1, (clickX - r.left) / r.width))
        origin = Math.max(0, Math.min(orig.length - 1, Math.floor(rx * orig.length)))
        vx = rx * 2 - 1
      }
      if (clickY != null && r.height > 0) {
        const ry = Math.max(0, Math.min(1, (clickY - r.top) / r.height))
        vy = ry * 2 - 1
      }
    }

    el.style.setProperty('--etch-dx', `${(-vx * 4).toFixed(1)}px`)
    el.style.setProperty('--etch-dy', `${(-vy * 2.5).toFixed(1)}px`)
    el.style.setProperty('--etch-skew', `${(vx * 3).toFixed(1)}deg`)
    el.setAttribute('data-etching', 'hot')
    const palette = PALETTES[mode++ % PALETTES.length] ?? PALETTES[0]
    jobs.set(el, { el, orig, origin, palette, t: 0, echo })
    ensureTick()
  }

  const onClick = (e: MouseEvent) => {
    const target = e.target instanceof Element ? e.target.closest<HTMLElement>(SELECTOR) : null
    if (target) trigger(target, e.clientX, e.clientY, true)
  }

  // Safe single-glyph hover shimmer: always restores canonical orig from hovers Map
  const onMove = (e: PointerEvent) => {
    if (!enabled() || e.pointerType !== 'mouse') return
    const now = performance.now()
    if (now - lastHoverAt < 90) return
    const target =
      e.target instanceof Element ? e.target.closest<HTMLElement>('h1.name, .strip .h2, [data-etch]') : null
    if (!target || target.childElementCount > 0 || jobs.has(target)) return

    const prev = hovers.get(target)
    const orig = prev ? prev.orig : (target.textContent ?? '')
    if (!orig.trim()) return
    const r = target.getBoundingClientRect()
    if (r.width <= 0) return

    lastHoverAt = now
    if (prev) clearTimeout(prev.timer)

    const rx = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width))
    const chars = [...orig]
    const idx = Math.max(0, Math.min(chars.length - 1, Math.floor(rx * chars.length)))
    if (chars[idx] === ' ' || chars[idx] === '\u00A0') {
      target.textContent = orig
      hovers.delete(target)
      return
    }

    const spark = PALETTES[0][Math.floor(now / 50) % PALETTES[0].length] ?? '#'
    chars[idx] = spark
    target.textContent = chars.join('')

    const timer = window.setTimeout(() => {
      hovers.delete(target)
      if (!jobs.has(target)) target.textContent = orig
    }, 130)
    hovers.set(target, { orig, timer })
  }

  const onCustom = (e: Event) => {
    const el = (e as CustomEvent<HTMLElement | null>).detail
    if (el) trigger(el, undefined, undefined, false)
  }

  document.addEventListener('click', onClick)
  document.addEventListener('pointermove', onMove, { passive: true })
  addEventListener('pixel:etch', onCustom)
  addEventListener('lang:changed', restoreAll)

  return () => {
    document.removeEventListener('click', onClick)
    document.removeEventListener('pointermove', onMove)
    removeEventListener('pixel:etch', onCustom)
    removeEventListener('lang:changed', restoreAll)
    restoreAll()
  }
}
