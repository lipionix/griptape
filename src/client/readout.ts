/** Pointer position in field cells for the top HUD. Digits only; 15 fps on the shared ticker. */
import { ticker } from '../lib/ticker'

const root = document.documentElement
let stopTick: (() => void) | undefined
let cell = 0
let x = 0
let y = 0
let lastX = 0
let lastY = 0
let energy = 0.15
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
  const spd = Math.hypot(e.clientX - lastX, e.clientY - lastY)
  lastX = x = e.clientX
  lastY = y = e.clientY
  energy = Math.min(1, Math.max(energy, spd * 0.014))
  has = true
}

function onSpike() {
  energy = 1
}

const IDLE_FRAMES = ['--- ---', 'NO  PTR', 'TTY  01', '---·---'] as const

function onLeave() {
  has = false
}

const almatyFmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Almaty',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
})

const sessionStart = performance.now()

function fmtSession(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000))
  const hh = String(Math.floor(s / 3600)).padStart(2, '0')
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0')
  const ss = String(s % 60).padStart(2, '0')
  return `${hh}:${mm}:${ss}`
}

function paint() {
  const sess = document.querySelector<HTMLElement>('[data-session-clock]')
  if (sess) {
    const val = fmtSession(performance.now() - sessionStart)
    if (sess.textContent !== val) sess.textContent = val
  }
  const clock = document.querySelector<HTMLElement>('[data-almaty-clock]')
  if (clock) {
    const now = `${almatyFmt.format(new Date())} UTC+5`
    if (clock.textContent !== now) clock.textContent = now
  }
  const meter = document.querySelector<HTMLElement>('[data-sig-meter]')
  if (meter) {
    energy = Math.max(0.12, energy * 0.84)
    const bars = meter.children
    const t = performance.now() * 0.008
    for (let i = 0; i < bars.length; i++) {
      const b = bars[i] as HTMLElement | undefined
      if (!b) continue
      const wave = 0.25 + 0.75 * Math.abs(Math.sin(t + i * 1.15))
      const lvl = Math.max(0.15, Math.min(1, energy * wave + 0.08))
      b.style.transform = `scaleY(${lvl.toFixed(2)})`
      b.toggleAttribute('data-peak', lvl > 0.78)
    }
  }
  const node = el()
  if (!node || !(cell > 0)) return
  const text = has
    ? `${digits(x / cell)} ${digits(y / cell)}`
    : (IDLE_FRAMES[Math.floor(performance.now() / 3000) % IDLE_FRAMES.length] ?? '--- ---')
  if (node.textContent !== text) node.textContent = text
}

function unbind() {
  window.removeEventListener('pointermove', onMove)
  window.removeEventListener('pointerdown', onSpike)
  window.removeEventListener('tv:jump', onSpike)
  window.removeEventListener('hud:spike', onSpike)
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
  const meter = document.querySelector<HTMLElement>('[data-sig-meter]')
  if (!on) {
    node.hidden = true
    if (meter) meter.hidden = true
    return
  }
  node.textContent = IDLE_FRAMES[0]
  node.hidden = false
  if (meter) meter.hidden = false
  measureCell()
  window.addEventListener('pointermove', onMove, { passive: true })
  window.addEventListener('pointerdown', onSpike, { passive: true })
  window.addEventListener('tv:jump', onSpike)
  window.addEventListener('hud:spike', onSpike)
  window.addEventListener('pointerleave', onLeave, { passive: true })
  root.addEventListener('pointerleave', onLeave, { passive: true })
  window.addEventListener('resize', measureCell, { passive: true })
  stopTick = ticker.add(paint, { fps: 15 })
}
