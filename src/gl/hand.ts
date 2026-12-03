/** Per-channel pointer law (D-53). Fades the mode; static tier stays at none. */
import { groove } from '../lib/groove'
import { pointer } from '../lib/pointer'
import { type Hand, handIndex } from '../lib/program'

const LAMP = handIndex('lamp')
const TUNE = handIndex('tune')
const GROOVE = handIndex('groove')
const LOCK = handIndex('lock')

export function createHand(animate: boolean, full: boolean) {
  let mode = 0
  let amt = 0
  let want = 0
  let lock = 0
  let lockY = 0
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
    const k = dt === 0 ? 1 : 1 - Math.exp(-dt / 0.16)
    want = animate ? handIndex(hand) : 0
    if (want !== mode) {
      amt += (0 - amt) * k
      if (amt < 0.05) {
        mode = want
        amt = 0
      }
    } else amt += (1 - amt) * k

    const hotLink = document.querySelector<HTMLElement>('#contact a:is(:hover, :focus-visible)')
    lock += ((hotLink && mode === LOCK ? 1 : 0) - lock) * k
    if (hotLink) {
      const r = hotLink.getBoundingClientRect()
      if (r.height > 0) lockY = (r.top + r.bottom) / 2 / (cssH / Math.max(grid.h, 1))
    }

    if (pointer.active) idle = 0
    else idle += dt
    if (animate && full && mode === LAMP && !pointer.active && idle > 0.7) {
      const fade = Math.min(1, (idle - 0.7) / 0.5)
      lamp.x = grid.w * 0.5 + Math.sin(time * 0.35) * grid.w * 0.22
      lamp.y = grid.h * 0.46 + Math.sin(time * 0.21 + 1.1) * grid.h * 0.07
      lamp.s = Math.max(lamp.s, 0.5 * fade)
    }

    let param = 0
    if (mode === TUNE) {
      const activeBand =
        document.querySelector<HTMLElement>('[data-tune][data-active="true"]') ??
        document.querySelector<HTMLElement>('[data-tune]:is(:hover, :focus-within)')
      if (activeBand) {
        const r = activeBand.getBoundingClientRect()
        if (r.height > 0) param = (r.top + r.bottom) / 2 / (cssH / Math.max(grid.h, 1))
      } else {
        const y = pointer.active ? pointer.y : cssH * 0.5
        param = y / (cssH / Math.max(grid.h, 1))
      }
    }
    if (mode === GROOVE) {
      const hot = document.querySelector('[data-media="vinyl"] button:is(:hover, :focus-visible)')
      const x = pointer.active ? pointer.x / Math.max(cssW, 1) : 0.5
      if (hot) {
        if (held < 0) held = x
      } else held = -1
      const rate = held < 0 ? x : held
      groove.rate = rate
      param = 0.05 + rate * 0.22
    }
    if (mode === LOCK) param = lockY
    return [mode, amt, param, lock]
  }

  return { update }
}
