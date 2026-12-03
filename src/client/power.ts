/** Screen off/on (W-04): 60 s without input -> CRT collapses to a line, then a dot.
 * Hiding the tab does not sleep; time away still counts. Any input or showing the tab -> short power-on.
 * Emits tv:power-off / tv:power-on for sound. */
const IDLE_MS = 60_000
const ON_MS = 420 // = --dur-power-on (--dur-out)
const WAKE = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'] as const

export function initPower(enabled: () => boolean) {
  const root = document.documentElement
  let idle: ReturnType<typeof setTimeout> | undefined
  let onTimer: ReturnType<typeof setTimeout> | undefined
  const sleep = () => {
    if (!enabled() || root.dataset.intro || root.dataset.power === 'off') return
    root.dataset.power = 'off'
    dispatchEvent(new Event('tv:power-off'))
  }
  const wake = () => {
    clearTimeout(idle)
    idle = setTimeout(sleep, IDLE_MS)
    if (root.dataset.power !== 'off') return
    root.dataset.power = 'on'
    dispatchEvent(new Event('tv:power-on'))
    clearTimeout(onTimer)
    onTimer = setTimeout(() => delete root.dataset.power, ON_MS)
  }
  for (const e of WAKE) addEventListener(e, wake, { passive: true })
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) wake()
  })
  wake()
}
