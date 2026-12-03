/** Omarchy-style click-origin pixel etch & hover micro-sparkle on Handjet display titles. */
import { ticker } from '../lib/ticker'

const PALETTES = ['█▓▒░▄▀■▪', '█▓#/+_01░', '▀▄▌▐█▓▒░'] as const
const SELECTOR = 'h1.name, .strip .h2, [data-mask], [data-etch], .card-title, .pt'
const DURATION = 0.54

interface Job {
  el: HTMLElement
  orig: string
  origin: number
  palette: string
  t: number
  echo: boolean
}

export function initEtch(enabled: () => boolean): () => void {
  const jobs = new Map<HTMLElement, Job>()
  let stopTick: (() => void) | undefined
  let mode = 0
  let lastHoverAt = 0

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
            const in1 = l1 > 0 && l1 < 4.8
            const in2 = l2 > 0 && l2 < 2.2
            if (in1 || in2) {
              const span = in1 ? l1 / 4.8 : l2 / 2.2
              const idx = Math.min(pal.length - 1, Math.floor(span * pal.length))
              const jitter = (Math.floor(job.t * 42) + i * 5) % 3
              out += pal[Math.min(pal.length - 1, idx + jitter)] ?? '█'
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
    const existing = jobs.get(el)
    const orig = existing ? existing.orig : (el.textContent ?? '')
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
    el.style.setProperty('--etch-skew', `${(vx * 3.5).toFixed(1)}deg`)
    el.setAttribute('data-etching', 'hot')
    const palette = PALETTES[mode++ % PALETTES.length] ?? PALETTES[0]
    jobs.set(el, { el, orig, origin, palette, t: 0, echo })
    ensureTick()
  }

  const onClick = (e: MouseEvent) => {
    const target = e.target instanceof Element ? e.target.closest<HTMLElement>(SELECTOR) : null
    if (target) trigger(target, e.clientX, e.clientY, true)
  }

  // Subtle single-glyph shimmer under pointer on big Handjet titles
  const onMove = (e: PointerEvent) => {
    if (!enabled() || e.pointerType !== 'mouse') return
    const now = performance.now()
    if (now - lastHoverAt < 95) return
    const target =
      e.target instanceof Element ? e.target.closest<HTMLElement>('h1.name, .strip .h2, [data-etch]') : null
    if (!target || target.childElementCount > 0 || jobs.has(target)) return
    const orig = target.textContent ?? ''
    if (!orig.trim()) return
    const r = target.getBoundingClientRect()
    if (r.width <= 0) return
    lastHoverAt = now
    const rx = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width))
    const idx = Math.max(0, Math.min(orig.length - 1, Math.floor(rx * orig.length)))
    const chars = [...orig]
    if (chars[idx] === ' ' || chars[idx] === '\u00A0') return
    const spark = PALETTES[0][Math.floor(now / 50) % PALETTES[0].length] ?? '▓'
    chars[idx] = spark
    target.textContent = chars.join('')
    window.setTimeout(() => {
      if (!jobs.has(target) && target.textContent === chars.join('')) target.textContent = orig
    }, 110)
  }

  const onCustom = (e: Event) => {
    const el = (e as CustomEvent<HTMLElement | null>).detail
    if (el) trigger(el, undefined, undefined, false)
  }

  document.addEventListener('click', onClick)
  document.addEventListener('pointermove', onMove, { passive: true })
  addEventListener('pixel:etch', onCustom)

  return () => {
    document.removeEventListener('click', onClick)
    document.removeEventListener('pointermove', onMove)
    removeEventListener('pixel:etch', onCustom)
    stopTick?.()
    for (const [el, job] of jobs) {
      el.textContent = job.orig
      el.removeAttribute('data-etching')
    }
    jobs.clear()
  }
}
