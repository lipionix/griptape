/** Omarchy-style radial block-character pixel etch on Handjet display titles (click or `pixel:etch` event). */
import { ticker } from '../lib/ticker'

const BLOCKS = '█▓▒░▀▄▪▫'
const SELECTOR = 'h1.name, .strip .h2, [data-mask], [data-etch]'
const DURATION = 0.46

interface Job {
  el: HTMLElement
  orig: string
  origin: number
  t: number
}

export function initEtch(enabled: () => boolean): () => void {
  const jobs = new Map<HTMLElement, Job>()
  let stopTick: (() => void) | undefined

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
          const chars = [...job.orig]
          const maxDist = Math.max(job.origin, chars.length - 1 - job.origin, 1)
          const wave = p * (maxDist + 6)
          let out = ''
          for (let i = 0; i < chars.length; i++) {
            const ch = chars[i] ?? ''
            if (ch === ' ' || ch === '\u00A0') {
              out += ch
              continue
            }
            const dist = Math.abs(i - job.origin)
            const local = wave - dist
            if (local > 0 && local < 4.5) {
              const idx = Math.min(BLOCKS.length - 1, Math.floor((local / 4.5) * BLOCKS.length))
              const jitter = (Math.floor(job.t * 36) + i * 7) % 3
              out += BLOCKS[Math.min(BLOCKS.length - 1, idx + jitter)] ?? '█'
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
      { fps: 24, priority: 8 },
    )
  }

  const trigger = (el: HTMLElement, clickX?: number) => {
    if (!enabled() || el.childElementCount > 0) return
    const existing = jobs.get(el)
    const orig = existing ? existing.orig : (el.textContent ?? '')
    if (!orig.trim()) return
    let origin = Math.floor(orig.length / 2)
    if (clickX != null) {
      const r = el.getBoundingClientRect()
      if (r.width > 0)
        origin = Math.max(0, Math.min(orig.length - 1, Math.floor(((clickX - r.left) / r.width) * orig.length)))
    }
    el.setAttribute('data-etching', '')
    jobs.set(el, { el, orig, origin, t: 0 })
    ensureTick()
  }

  const onClick = (e: MouseEvent) => {
    const target = e.target instanceof Element ? e.target.closest<HTMLElement>(SELECTOR) : null
    if (target) trigger(target, e.clientX)
  }

  const onCustom = (e: Event) => {
    const el = (e as CustomEvent<HTMLElement | null>).detail
    if (el) trigger(el)
  }

  document.addEventListener('click', onClick)
  addEventListener('pixel:etch', onCustom)

  return () => {
    document.removeEventListener('click', onClick)
    removeEventListener('pixel:etch', onCustom)
    stopTick?.()
    for (const [el, job] of jobs) {
      el.textContent = job.orig
      el.removeAttribute('data-etching')
    }
    jobs.clear()
  }
}
