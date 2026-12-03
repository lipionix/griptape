/** Subtle IT / Linux / SRE easter eggs: typed commands, Konami, brand triple-click, footer /dev/null, field dblclick. */
import { showOsd } from './remote'

interface EggHost {
  enabled: () => boolean
  degauss: () => void
  glitch: () => void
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
const COMMANDS: [string, string, string, 'degauss' | 'glitch'][] = [
  [':q!', 'VIM', 'escaped successfully', 'degauss'],
  ['wq', 'VIM', 'written & quit', 'glitch'],
  ['arch', 'ARCH', 'i use arch btw', 'degauss'],
  ['btw', 'ARCH', 'i use arch btw', 'degauss'],
  ['sudo', 'SUDO', 'uid=0(root)', 'glitch'],
  ['ping', 'PING', '0.042 ms — 0% packet loss', 'glitch'],
  ['uptime', 'UPTIME', 'up 100% — load avg 0.00', 'glitch'],
  ['rmrf', 'RM -RF', 'nice try — read-only fs', 'degauss'],
]

export function initEggs(host: EggHost): () => void {
  // Dry uname-style console note for anyone opening DevTools
  const cs = getComputedStyle(document.documentElement)
  const sig = cs.getPropertyValue('--color-signal').trim()
  const ink = cs.getPropertyValue('--color-ink-2').trim()
  console.info(
    '%cgriptape%c — Linux 6.x x86_64 | Arch | tty1\nhints: type :q!, sudo, arch, ping, rmrf — or dblclick the field',
    `color:${sig};font-weight:700`,
    `color:${ink}`,
  )

  let buf = ''
  let kIdx = 0
  let dotClicks = 0
  let dotTimer: number | undefined
  let footTimer: number | undefined
  let footOrig: string | null = null

  const fire = (big: string, small: string, fx: 'degauss' | 'glitch') => {
    showOsd(big, small)
    dispatchEvent(new Event('hud:spike'))
    if (fx === 'degauss') host.degauss()
    else host.glitch()
  }

  const onKey = (e: KeyboardEvent) => {
    if (!host.enabled() || e.ctrlKey || e.metaKey || e.altKey) return
    if (e.target instanceof Element && e.target.closest(TYPING)) return

    // Konami sequence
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
    for (const [cmd, big, small, fx] of COMMANDS) {
      if (buf.endsWith(cmd)) {
        buf = ''
        const kind = cmd === 'ping' ? 'ping' : cmd === 'sudo' || cmd === 'rmrf' ? 'warn' : 'ok'
        dispatchEvent(new CustomEvent('tv:egg', { detail: { kind } }))
        fire(big, small, fx)
        return
      }
    }
  }

  // Double-click empty field -> CRT degauss coil wave
  const onDblClick = (e: MouseEvent) => {
    if (!host.enabled()) return
    const t = e.target instanceof Element ? e.target : null
    if (!t || t.closest('a, button, summary, [data-carousel-stage], h1, h2, [data-etch]')) return
    dispatchEvent(new Event('hud:spike'))
    dispatchEvent(new Event('tv:degauss'))
    host.degauss()
  }

  // Triple-click the red brand pixel in the HUD -> TTY1 60°N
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
    dotTimer = window.setTimeout(() => {
      dotClicks = 0
    }, 650)
  }

  // Click the bottom-left privacy notice -> /dev/null easter egg
  const foot = document.querySelector<HTMLElement>('.foot-note')
  const onFootClick = () => {
    if (!host.enabled() || !foot) return
    if (footOrig === null) footOrig = foot.textContent ?? ''
    foot.textContent = '0 cookies · 0 trackers · /dev/null'
    dispatchEvent(new CustomEvent('pixel:etch', { detail: foot }))
    dispatchEvent(new CustomEvent('tv:egg', { detail: { kind: 'devnull' } }))
    dispatchEvent(new Event('hud:spike'))
    clearTimeout(footTimer)
    footTimer = window.setTimeout(() => {
      if (footOrig !== null && foot) {
        foot.textContent = footOrig
        dispatchEvent(new CustomEvent('pixel:etch', { detail: foot }))
      }
      footOrig = null
    }, 2600)
  }

  const onLang = () => {
    clearTimeout(footTimer)
    footOrig = null
  }

  addEventListener('keydown', onKey)
  document.addEventListener('dblclick', onDblClick)
  dot?.addEventListener('click', onDotClick)
  foot?.addEventListener('click', onFootClick)
  addEventListener('lang:changed', onLang)

  return () => {
    removeEventListener('keydown', onKey)
    document.removeEventListener('dblclick', onDblClick)
    dot?.removeEventListener('click', onDotClick)
    foot?.removeEventListener('click', onFootClick)
    removeEventListener('lang:changed', onLang)
    clearTimeout(dotTimer)
    clearTimeout(footTimer)
  }
}
