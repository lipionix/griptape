/** Omarchy-style click-origin pixel etch & hover micro-sparkle rendered via ::after overlay (zero layout shift). */
import { ticker } from '../lib/ticker'

// Width-matched native ASCII glyphs present in Handjet & Geist Mono (no word-breaking slashes/dashes in regular set)
const PALETTES = ['#+=*01_X', '01_#+=*X', 'X*+=#_01'] as const
const NARROW = '|:.!/'
const NARROW_RE = /[ilIjіІїЇ1.,:;\-/|!'()]/
const SELECTOR = 'h1.name, .strip .h2, [data-mask], [data-etch], .card-title, .pt'
const DURATION = 0.52

interface Snapshot {
  text: string
  midWrap: boolean
}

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

const range = typeof document !== 'undefined' ? document.createRange() : null

function pickGlyph(ch: string, pal: string, idx: number, jitter: number): string {
  if (NARROW_RE.test(ch)) return NARROW[(idx + jitter) % NARROW.length] ?? '|'
  return pal[Math.min(pal.length - 1, idx + jitter)] ?? '#'
}

/** Snapshot rendered text with explicit '\n' at wrapped line breaks so ::after matches el line-for-line. */
function snapshotText(el: HTMLElement): Snapshot {
  const tn = el.childNodes.length === 1 && el.firstChild?.nodeType === Node.TEXT_NODE ? el.firstChild : null
  if (!tn || !range) return { text: (el.textContent ?? '').trim().replace(/\s+/g, ' '), midWrap: false }

  const raw = tn.nodeValue ?? ''
  const words: { text: string; start: number; end: number }[] = []
  for (const m of raw.matchAll(/\S+/g)) {
    words.push({ text: m[0], start: m.index, end: m.index + m[0].length })
  }
  if (!words.length) return { text: '', midWrap: false }
  if (words.length === 1) {
    const w = words[0]
    if (!w) return { text: '', midWrap: false }
    range.setStart(tn, w.start)
    range.setEnd(tn, w.end)
    return { text: w.text, midWrap: range.getClientRects().length > 1 }
  }

  let text = ''
  let prevTop = -Infinity
  let midWrap = false
  for (let i = 0; i < words.length; i++) {
    const w = words[i]
    if (!w) continue
    range.setStart(tn, w.start)
    range.setEnd(tn, w.end)
    const rects = range.getClientRects()
    if (rects.length > 1) midWrap = true
    const top = rects[0]?.top ?? range.getBoundingClientRect().top
    if (i > 0) text += top > prevTop + 4 ? '\n' : ' '
    text += w.text
    prevTop = rects[rects.length - 1]?.top ?? top
  }
  return { text, midWrap }
}

function clearOverlay(el: HTMLElement): void {
  el.removeAttribute('data-etch-live')
  el.removeAttribute('data-etching')
  el.removeAttribute('data-etch-wrap')
}

export function initEtch(enabled: () => boolean): () => void {
  const jobs = new Map<HTMLElement, Job>()
  const hovers = new Map<HTMLElement, HoverState>()
  let stopTick: (() => void) | undefined
  let mode = 0
  let lastHoverAt = 0

  const cancelHover = (el: HTMLElement): void => {
    const h = hovers.get(el)
    if (!h) return
    clearTimeout(h.timer)
    hovers.delete(el)
  }

  const restoreAll = () => {
    for (const [el, h] of hovers) {
      clearTimeout(h.timer)
      clearOverlay(el)
    }
    hovers.clear()
    for (const [el] of jobs) clearOverlay(el)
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
            clearOverlay(el)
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
            if (ch === ' ' || ch === '\u00A0' || ch === '\n') {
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
              out += pickGlyph(ch, pal, idx, jitter)
            } else {
              out += ch
            }
          }
          el.setAttribute('data-etch-live', out)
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
    cancelHover(el)
    const snap = snapshotText(el)
    if (!snap.text) return

    let origin = Math.floor(snap.text.length / 2)
    let vx = 0
    let vy = 0
    if (clickX != null) {
      const r = el.getBoundingClientRect()
      if (r.width > 0) {
        const rx = Math.max(0, Math.min(1, (clickX - r.left) / r.width))
        origin = Math.max(0, Math.min(snap.text.length - 1, Math.floor(rx * snap.text.length)))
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
    if (snap.midWrap) el.setAttribute('data-etch-wrap', '')
    else el.removeAttribute('data-etch-wrap')
    el.setAttribute('data-etching', 'hot')
    el.setAttribute('data-etch-live', snap.text)
    const palette = PALETTES[mode++ % PALETTES.length] ?? PALETTES[0]
    jobs.set(el, { el, orig: snap.text, origin, palette, t: 0, echo })
    ensureTick()
  }

  const onClick = (e: MouseEvent) => {
    const target = e.target instanceof Element ? e.target.closest<HTMLElement>(SELECTOR) : null
    if (target) trigger(target, e.clientX, e.clientY, true)
  }

  // Safe single-glyph hover shimmer via ::after overlay (zero layout shift, never mutates textContent)
  const onMove = (e: PointerEvent) => {
    if (!enabled() || e.pointerType !== 'mouse') return
    const now = performance.now()
    if (now - lastHoverAt < 90) return
    const target =
      e.target instanceof Element ? e.target.closest<HTMLElement>('h1.name, .strip .h2, [data-etch]') : null
    if (!target || target.childElementCount > 0 || jobs.has(target)) return

    const prev = hovers.get(target)
    const snap = prev ? { text: prev.orig, midWrap: target.hasAttribute('data-etch-wrap') } : snapshotText(target)
    if (!snap.text) return
    const r = target.getBoundingClientRect()
    if (r.width <= 0) return

    lastHoverAt = now
    if (prev) clearTimeout(prev.timer)

    const rx = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width))
    const chars = [...snap.text]
    const idx = Math.max(0, Math.min(chars.length - 1, Math.floor(rx * chars.length)))
    const ch = chars[idx] ?? ''
    if (ch === ' ' || ch === '\u00A0' || ch === '\n') {
      hovers.delete(target)
      clearOverlay(target)
      return
    }

    chars[idx] = pickGlyph(ch, PALETTES[0], Math.floor(now / 50) % PALETTES[0].length, 0)
    if (snap.midWrap) target.setAttribute('data-etch-wrap', '')
    else target.removeAttribute('data-etch-wrap')
    target.setAttribute('data-etch-live', chars.join(''))

    const timer = window.setTimeout(() => {
      hovers.delete(target)
      if (!jobs.has(target)) clearOverlay(target)
    }, 130)
    hovers.set(target, { orig: snap.text, timer })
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
