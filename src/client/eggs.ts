/** Discoverable UI + IT/Linux/Cyberpunk 2077 easter eggs: Breach Protocol, Relic Malfunction, Blackwall Pulse, 2077 clock, typed cmds. */
import { showOsd } from './remote'

interface EggHost {
  enabled: () => boolean
  degauss: () => void
  glitch: () => void
  relic: () => void
  blackwall: () => void
}

const KONAMI = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
]
const TYPING = 'input, textarea, select, [contenteditable]:not([contenteditable="false"])'
const COMMANDS: [string, string, string, 'degauss' | 'glitch' | 'relic' | 'blackwall'][] = [
  [':q!', 'VIM', 'escaped successfully', 'degauss'],
  ['wq', 'VIM', 'written & quit', 'glitch'],
  ['arch', 'ARCH', 'i use arch btw', 'degauss'],
  ['btw', 'ARCH', 'i use arch btw', 'degauss'],
  ['sudo', 'SUDO', 'uid=0(root)', 'glitch'],
  ['ping', 'PING', '0.042 ms — 0% packet loss', 'glitch'],
  ['uptime', 'UPTIME', 'up 100% — load avg 0.00', 'glitch'],
  ['rmrf', 'RM -RF', 'nice try — read-only fs', 'degauss'],
  ['relic', 'RELIC', 'malfunction detected', 'relic'],
  ['samurai', 'WAKE UP', 'we have a site to burn', 'relic'],
  ['blackwall', 'BLACKWALL', 'ice breach detected', 'blackwall'],
  ['arasaka', 'ARASAKA', 'access denied // ice active', 'glitch'],
]

export function initEggs(host: EggHost): () => void {
  const cs = getComputedStyle(document.documentElement)
  const sig = cs.getPropertyValue('--color-signal').trim()
  const ink = cs.getPropertyValue('--color-ink-2').trim()
  console.info(
    '%cgriptape%c — Linux 6.x | Arch | Night City tty1\ntips: click signal bars (Breach), 5x CRT dial (Relic), 3x clock (2077), 2x footer (Blackwall)',
    `color:${sig};font-weight:700`,
    `color:${ink}`,
  )

  let buf = ''
  let kIdx = 0
  let dotClicks = 0
  let dotTimer: number | undefined
  let dotHold: number | undefined
  let footTimer: number | undefined
  let footOrig: string | null = null
  let crtClicks = 0
  let crtTimer: number | undefined
  let clkClicks = 0
  let clkTimer: number | undefined
  let clkHoldTimer: number | undefined
  let vikClicks = 0
  let vikTimer: number | undefined

  const cyber = (kind: string, param = 0) => dispatchEvent(new CustomEvent('tv:cyber', { detail: { kind, param } }))
  const triggerRelic = (big = 'RELIC', small = 'malfunction detected') => {
    showOsd(big, small)
    dispatchEvent(new Event('hud:spike'))
    cyber('relic')
    host.relic()
  }
  const triggerBlackwall = (big = 'BLACKWALL', small = 'ice breached') => {
    showOsd(big, small)
    dispatchEvent(new Event('hud:spike'))
    cyber('blackwall')
    host.blackwall()
  }
  const launchBreach = () => {
    if (!host.enabled()) return
    void import('./breach').then((m) => m.openBreach(() => triggerBlackwall('DAEMON', 'ice breached // blackwall')))
  }
  const trigger2077 = () => {
    const clock = document.querySelector<HTMLElement>('[data-session-clock]')
    showOsd('2077', 'night city // signal lock')
    dispatchEvent(new Event('hud:spike'))
    cyber('kiroshi')
    if (!clock) return
    const prev = clock.textContent ?? '00:00:00'
    clock.textContent = '2077:12:03'
    dispatchEvent(new CustomEvent('pixel:etch', { detail: clock }))
    clearTimeout(clkHoldTimer)
    clkHoldTimer = window.setTimeout(() => {
      clock.textContent = prev
    }, 2400)
  }

  const fire = (big: string, small: string, fx: 'degauss' | 'glitch' | 'relic' | 'blackwall') => {
    if (fx === 'relic') return triggerRelic(big, small)
    if (fx === 'blackwall') return triggerBlackwall(big, small)
    showOsd(big, small)
    dispatchEvent(new Event('hud:spike'))
    if (fx === 'degauss') host.degauss()
    else host.glitch()
  }

  const onKey = (e: KeyboardEvent) => {
    if (!host.enabled() || e.ctrlKey || e.metaKey || e.altKey) return
    if (e.target instanceof Element && e.target.closest(TYPING)) return
    const expect = KONAMI[kIdx]
    if (expect && (e.key === expect || e.key.toLowerCase() === expect)) {
      kIdx++
      if (kIdx === KONAMI.length) {
        kIdx = 0
        dispatchEvent(new CustomEvent('tv:egg', { detail: { kind: 'konami' } }))
        fire('TTY0', 'kernel panic: not syncing (jk)', 'degauss')
        return
      }
    } else {
      kIdx = e.key === KONAMI[0] ? 1 : 0
    }
    if (e.key.length !== 1) return
    buf = (buf + e.key.toLowerCase()).slice(-12)
    if (buf.endsWith('breach')) {
      buf = ''
      launchBreach()
      return
    }
    if (buf.endsWith('2077')) {
      buf = ''
      trigger2077()
      return
    }
    for (const [cmd, big, small, fx] of COMMANDS) {
      if (buf.endsWith(cmd)) {
        buf = ''
        if (fx === 'degauss' || fx === 'glitch') {
          const kind = cmd === 'ping' ? 'ping' : cmd === 'sudo' || cmd === 'rmrf' || cmd === 'arasaka' ? 'warn' : 'ok'
          dispatchEvent(new CustomEvent('tv:egg', { detail: { kind } }))
        }
        fire(big, small, fx)
        return
      }
    }
  }

  const onDblClick = (e: MouseEvent) => {
    if (!host.enabled()) return
    const t = e.target instanceof Element ? e.target : null
    if (!t || t.closest('a, button, summary, [data-carousel-stage], h1, h2, [data-etch], [data-viking]')) return
    dispatchEvent(new Event('hud:spike'))
    dispatchEvent(new Event('tv:degauss'))
    host.degauss()
  }

  // Discoverable UI trigger 1: HUD signal meter click -> Breach Protocol 4x4 mini-game
  const meter = document.querySelector<HTMLElement>('[data-sig-meter]')
  if (meter) {
    meter.dataset.breachTrigger = '1'
    meter.title = 'ICE // Breach Protocol'
  }
  const onMeterClick = () => launchBreach()

  // Discoverable UI trigger 2: 5x rapid CRT dial click -> Relic Malfunction (overclock)
  const crtBtn = document.querySelector<HTMLElement>('[data-crt-dial]')
  const onCrtClick = () => {
    if (!host.enabled()) return
    crtClicks++
    clearTimeout(crtTimer)
    if (crtClicks >= 5) {
      crtClicks = 0
      triggerRelic('RELIC', 'overclock // biochip sync err')
      return
    }
    crtTimer = window.setTimeout(() => (crtClicks = 0), 1800)
  }

  // Discoverable UI trigger 3: 3x rapid HUD clock click -> 2077 jump
  const clockBtn = document.querySelector<HTMLElement>('[data-session-clock]')
  const onClockClick = () => {
    if (!host.enabled()) return
    clkClicks++
    clearTimeout(clkTimer)
    if (clkClicks >= 3) {
      clkClicks = 0
      trigger2077()
      return
    }
    clkTimer = window.setTimeout(() => (clkClicks = 0), 900)
  }

  // Discoverable UI trigger 4: HUD red dot triple-click (TTY1) OR 650 ms hold (Breach Protocol)
  const dot = document.querySelector<HTMLElement>('.brand .dot')
  const onDotClick = (e: MouseEvent) => {
    if (!host.enabled()) return
    dotClicks++
    clearTimeout(dotTimer)
    if (dotClicks >= 2) e.preventDefault()
    if (dotClicks >= 3) {
      dotClicks = 0
      dispatchEvent(new CustomEvent('tv:egg', { detail: { kind: 'tty' } }))
      fire('TTY1', '60°N // signal locked', 'degauss')
      return
    }
    dotTimer = window.setTimeout(() => (dotClicks = 0), 650)
  }
  const onDotDown = () => {
    if (!host.enabled()) return
    clearTimeout(dotHold)
    dotHold = window.setTimeout(launchBreach, 650)
  }
  const onDotUp = () => clearTimeout(dotHold)

  // Discoverable UI trigger 5: Footer click (/dev/null) -> 2nd click triggers Blackwall Pulse
  const foot = document.querySelector<HTMLElement>('.foot-note')
  const onFootClick = () => {
    if (!host.enabled() || !foot) return
    if (footOrig !== null) {
      triggerBlackwall('BLACKWALL', 'trace purged // /dev/null')
      return
    }
    footOrig = foot.textContent ?? ''
    foot.textContent = '0 cookies · 0 trackers · /dev/null'
    dispatchEvent(new CustomEvent('pixel:etch', { detail: foot }))
    dispatchEvent(new CustomEvent('tv:egg', { detail: { kind: 'devnull' } }))
    dispatchEvent(new Event('hud:spike'))
    clearTimeout(footTimer)
    footTimer = window.setTimeout(() => {
      if (footOrig !== null) {
        foot.textContent = footOrig
        dispatchEvent(new CustomEvent('pixel:etch', { detail: foot }))
      }
      footOrig = null
    }, 2600)
  }

  // Discoverable UI trigger 6: 5x rapid Viking pokes -> WAKE UP samurai + Relic
  const onVikingPoke = (e: Event) => {
    if (!host.enabled() || (e as CustomEvent<{ action?: string }>).detail?.action !== 'grab') return
    vikClicks++
    clearTimeout(vikTimer)
    if (vikClicks >= 5) {
      vikClicks = 0
      triggerRelic('WAKE UP', 'we have a site to burn')
      return
    }
    vikTimer = window.setTimeout(() => (vikClicks = 0), 2200)
  }

  const onLang = () => {
    clearTimeout(footTimer)
    footOrig = null
  }

  addEventListener('keydown', onKey)
  document.addEventListener('dblclick', onDblClick)
  meter?.addEventListener('click', onMeterClick)
  crtBtn?.addEventListener('click', onCrtClick)
  clockBtn?.addEventListener('click', onClockClick)
  dot?.addEventListener('click', onDotClick)
  dot?.addEventListener('pointerdown', onDotDown)
  addEventListener('pointerup', onDotUp)
  foot?.addEventListener('click', onFootClick)
  addEventListener('tv:viking', onVikingPoke)
  addEventListener('lang:changed', onLang)

  return () => {
    removeEventListener('keydown', onKey)
    document.removeEventListener('dblclick', onDblClick)
    meter?.removeEventListener('click', onMeterClick)
    crtBtn?.removeEventListener('click', onCrtClick)
    clockBtn?.removeEventListener('click', onClockClick)
    dot?.removeEventListener('click', onDotClick)
    dot?.removeEventListener('pointerdown', onDotDown)
    removeEventListener('pointerup', onDotUp)
    foot?.removeEventListener('click', onFootClick)
    removeEventListener('tv:viking', onVikingPoke)
    removeEventListener('lang:changed', onLang)
    clearTimeout(dotTimer)
    clearTimeout(dotHold)
    clearTimeout(footTimer)
    clearTimeout(crtTimer)
    clearTimeout(clkTimer)
    clearTimeout(clkHoldTimer)
    clearTimeout(vikTimer)
  }
}
