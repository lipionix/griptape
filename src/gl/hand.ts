/** Per-channel pointer law (D-53). Caches DOM rects to avoid per-frame layout reflows. */
import { pointer } from '../lib/pointer'
import { groove, type Hand, handIndex } from '../lib/program'
import { layoutRect } from '../lib/rect'

const LAMP = handIndex('lamp')
const TUNE = handIndex('tune')
const GROOVE = handIndex('groove')
const LENS = handIndex('lens')
const LOCK = handIndex('lock')

export function createHand(animate: boolean, full: boolean) {
  let mode = 0
  let amt = 0
  let want = 0
  let lock = 0
  let lockY = 0
  let tuneY = 0
  let tuneEl: HTMLElement | null = null
  let lockEl: HTMLElement | null = null
  let lensEl: HTMLElement | null = null
  let lensCx = 0
  let lensCy = 0
  let lensFocus = 0
  let held = -1
  let idle = 0

  function update(
    dt: number,
    time: number,
    hand: Hand,
    lamp: { x: number; y: number; s: number },
    grid: { w: number; h: number },
    cssW: number,
    cssH: number,
  ): [number, number, number, number] {
    const k = dt === 0 ? 1 : 1 - Math.exp(-Math.min(dt, 0.05) / 0.16)
    want = animate ? handIndex(hand) : 0
    if (want !== mode) {
      amt += (0 - amt) * k
      if (amt < 0.05) {
        mode = want
        amt = 0
      }
    } else amt += (1 - amt) * k

    if (mode === LOCK) {
      const hotLink = document.querySelector<HTMLElement>('#contact a:is(:hover, :focus-visible)')
      lock += ((hotLink ? 1 : 0) - lock) * k
      if (hotLink && hotLink !== lockEl) {
        lockEl = hotLink
        const r = layoutRect(hotLink)
        if (r.height > 0) lockY = (r.top + r.bottom) / 2 / (cssH / Math.max(grid.h, 1))
      } else if (!hotLink) lockEl = null
    } else {
      lock += (0 - lock) * k
      lockEl = null
    }

    if (pointer.active) idle = 0
    else idle += Math.min(dt, 0.05)
    if (animate && full && mode === LAMP && !pointer.active && idle > 0.7) {
      const fade = Math.min(1, (idle - 0.7) / 0.5)
      lamp.x = grid.w * 0.5 + Math.sin(time * 0.35) * grid.w * 0.22
      lamp.y = grid.h * 0.46 + Math.sin(time * 0.21 + 1.1) * grid.h * 0.07
      lamp.s = Math.max(lamp.s, 0.5 * fade)
    }

    let param = 0
    let wVal = lock
    if (mode === TUNE) {
      const activeBand = document.querySelector<HTMLElement>('[data-tune][data-active="true"]')
      if (activeBand && activeBand !== tuneEl) {
        tuneEl = activeBand
        const r = layoutRect(activeBand)
        if (r.height > 0) tuneY = (r.top + r.bottom) / 2 / (cssH / Math.max(grid.h, 1))
      }
      param = tuneY || grid.h * 0.5
      const rack = document.querySelector<HTMLElement>('[data-rack]')
      wVal = Number(rack?.dataset.wave ?? 0)
    } else tuneEl = null

    if (mode === GROOVE) {
      const hot = document.querySelector('[data-media="vinyl"] [data-carousel-stage]:hover')
      const x = pointer.active ? pointer.x / Math.max(cssW, 1) : 0.5
      if (hot) {
        if (held < 0) held = x
      } else held = -1
      const rate = held < 0 ? x : held
      groove.rate = rate
      param = 0.05 + rate * 0.22
    }
    if (mode === LENS) {
      if (!lensEl) {
        lensEl = document.querySelector<HTMLElement>('#projects [data-lens]')
        if (lensEl) {
          const r = layoutRect(lensEl)
          if (r.width > 0 && r.height > 0) {
            lensCx = ((r.left + r.right) / 2 / Math.max(cssW, 1)) * grid.w
            lensCy = ((r.top + r.bottom) / 2 / Math.max(cssH, 1)) * grid.h
          }
        }
      }
      const hotLens = Boolean(lensEl?.matches(':hover'))
      lensFocus += ((hotLens ? 1 : 0) - lensFocus) * k
      if (animate && !pointer.active && lensCx > 0) {
        lamp.x = lensCx
        lamp.y = lensCy
        lamp.s = Math.max(lamp.s, 0.4)
      }
      param = lensFocus
      wVal = lensFocus
    } else {
      lensFocus += (0 - lensFocus) * k
      lensEl = null
    }
    if (mode === LOCK) param = lockY
    return [mode, amt, param, wVal]
  }

  const invalidate = () => {
    tuneEl = null
    lockEl = null
    lensEl = null
  }

  return { update, invalidate }
}
