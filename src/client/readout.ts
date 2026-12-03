/** Pointer position in field cells for the top HUD. Digits only; 15 fps on the shared ticker. */
import { ticker } from '../lib/ticker'

const root = document.documentElement
let stopTick: (() => void) | undefined
let cell = 0
let x = 0
let y = 0
let has = false

function measureCell() {
  const raw = getComputedStyle(root).getPropertyValue('--cell').trim()
  const direct = raw.endsWith('px') ? Number.parseFloat(raw) : Number.NaN
  if (direct > 0) {
    cell = direct
    return
  }
  // --cell is a clamp(); the specified value is not px. Measure it once per enable/resize.
  const probe = document.createElement('div')
  probe.style.cssText = 'position:absolute;visibility:hidden;width:var(--cell)'
  root.append(probe)
  cell = probe.getBoundingClientRect().width || cell || 8
  probe.remove()
}

function el(): HTMLElement | null {
  return document.querySelector<HTMLElement>('[data-readout]')
}

function digits(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(3, '0')
}

function onMove(e: PointerEvent) {
  x = e.clientX
  y = e.clientY
  has = true
}

function onLeave() {
  has = false
  const node = el()
  if (node) node.textContent = ''
}

const almatyFmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Almaty',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
})

function paint() {
  const clock = document.querySelector<HTMLElement>('[data-almaty-clock]')
  if (clock) {
    const now = `${almatyFmt.format(new Date())} UTC+5`
    if (clock.textContent !== now) clock.textContent = now
  }
  const node = el()
  if (!node || !has || !(cell > 0)) return
  const text = `${digits(x / cell)} ${digits(y / cell)}`
  if (node.textContent !== text) node.textContent = text
}

function unbind() {
  window.removeEventListener('pointermove', onMove)
  window.removeEventListener('pointerleave', onLeave)
  root.removeEventListener('pointerleave', onLeave)
  window.removeEventListener('resize', measureCell)
}

/** Start or stop the ticker listener. False hides the readout. */
export function syncReadout(on: boolean) {
  stopTick?.()
  stopTick = undefined
  unbind()
  has = false
  const node = el()
  if (!node) return
  node.textContent = ''
  if (!on) {
    node.hidden = true
    return
  }
  node.hidden = false
  measureCell()
  window.addEventListener('pointermove', onMove, { passive: true })
  window.addEventListener('pointerleave', onLeave, { passive: true })
  root.addEventListener('pointerleave', onLeave, { passive: true })
  window.addEventListener('resize', measureCell, { passive: true })
  stopTick = ticker.add(paint, { fps: 15 })
}
