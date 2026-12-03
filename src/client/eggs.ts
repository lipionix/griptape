/** Discoverable UI + IT/Linux/Cyberpunk 2077 easter eggs with [X/10] session hunt tracker (D-61). */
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
const TOTAL = 10

export function initEggs(host: EggHost): () => void {
  const cs = getComputedStyle(document.documentElement)
  console.info(
    '%cgriptape%c — 10 hidden nodes on this page. Poke HUD, clock, CRT, signal bars, portrait, Arch, Viking, privacy box & footer.',
    `color:${cs.getPropertyValue('--color-signal').trim()};font-weight:700`,
    `color:${cs.getPropertyValue('--color-ink-2').trim()}`,
  )

  const found = new Set<string>()
  const offs: (() => void)[] = []
  const timers: number[] = []
  const after = (ms: number, fn: () => void) => {
    const id = window.setTimeout(fn, ms)
    timers.push(id)
    return id
  }
  const on = (el: EventTarget | null, ev: string, fn: (e: Event) => void) => {
    if (!el) return
    el.addEventListener(ev, fn)
    offs.push(() => el.removeEventListener(ev, fn))
  }
  const multi = (el: Element | null, need: number, win: number, fn: (e: Event) => void, preventFrom = 99) => {
    let n = 0
    let t = 0
    on(el, 'click', (e) => {
      if (!host.enabled()) return
      n++
      clearTimeout(t)
      if (n >= preventFrom) e.preventDefault()
      if (n >= need) {
        n = 0
        fn(e)
        return
      }
      t = after(win, () => (n = 0))
    })
  }

  const cyber = (kind: string, param = 0) => dispatchEvent(new CustomEvent('tv:cyber', { detail: { kind, param } }))
  const eggSfx = (kind: string) => dispatchEvent(new CustomEvent('tv:egg', { detail: { kind } }))
  const mark = (id: string, big: string, small: string, fx: 'degauss' | 'glitch' | 'relic' | 'blackwall') => {
    found.add(id)
    const tag = `${small} · [${found.size}/${TOTAL}]`
    showOsd(big, tag)
    dispatchEvent(new Event('hud:spike'))
    if (fx === 'relic') {
      cyber('relic')
      host.relic()
    } else if (fx === 'blackwall') {
      cyber('blackwall')
      host.blackwall()
    } else if (fx === 'degauss') host.degauss()
    else host.glitch()
  }

  const launchBreach = () => {
    if (!host.enabled()) return
    void import('./breach').then((m) =>
      m.openBreach(() => mark('breach', 'DAEMON', 'ice breached // blackwall', 'blackwall')),
    )
  }

  const swapText = (el: Element | null, temp: string, ms: number) => {
    if (!el) return
    const prev = el.textContent ?? ''
    el.textContent = temp
    dispatchEvent(new CustomEvent('pixel:etch', { detail: el }))
    after(ms, () => {
      el.textContent = prev
      dispatchEvent(new CustomEvent('pixel:etch', { detail: el }))
    })
  }

  // 1. HUD signal meter click (or red dot 650ms hold) -> Breach Protocol 4x4
  const meter = document.querySelector<HTMLElement>('[data-sig-meter]')
  if (meter) {
    meter.dataset.breachTrigger = '1'
    meter.title = 'ICE // Breach Protocol'
  }
  on(meter, 'click', launchBreach)

  // 2. HUD red dot: 3x click -> TTY1 60°N, 650ms hold -> Breach Protocol
  const dot = document.querySelector<HTMLElement>('.brand .dot')
  let dotHold = 0
  multi(
    dot,
    3,
    650,
    () => {
      eggSfx('tty')
      mark('tty', 'TTY1', '60°N // signal locked', 'degauss')
    },
    2,
  )
  on(dot, 'pointerdown', () => {
    if (!host.enabled()) return
    clearTimeout(dotHold)
    dotHold = after(650, launchBreach)
  })
  on(window, 'pointerup', () => clearTimeout(dotHold))

  // 3. HUD ~/cwd prompt 3x click -> sudo root
  const cwd = document.querySelector<HTMLElement>('[data-hud-cwd]')
  multi(
    cwd,
    3,
    900,
    () => {
      eggSfx('ok')
      swapText(cwd, 'root@tty1:~#', 3000)
      mark('sudo', 'SUDO', 'uid=0(root)', 'glitch')
    },
    2,
  )

  // 4. HUD clock 3x click -> 2077 jump
  const clock = document.querySelector<HTMLElement>('[data-session-clock]')
  multi(clock, 3, 900, () => {
    cyber('kiroshi')
    swapText(clock, '2077:12:03', 2500)
    mark('2077', '2077', 'night city // signal lock', 'glitch')
  })

  // 5. HUD CRT dial 5x rapid click -> Relic Malfunction overclock
  multi(document.querySelector('[data-crt-dial]'), 5, 1800, () => {
    mark('relic', 'RELIC', 'overclock // biochip err', 'relic')
  })

  // 6. Hero portrait double-click -> PING 0.042 ms
  on(document.querySelector('#top .fig'), 'dblclick', () => {
    if (!host.enabled()) return
    eggSfx('ping')
    mark('ping', 'PING', '0.042 ms · 0% loss', 'glitch')
  })

  // 7. Learning "// i use arch btw" 3x rapid click -> VIM :q! + pacman
  const arch = document.querySelector('.arch')
  multi(arch, 3, 1100, () => {
    eggSfx('ok')
    swapText(arch, '// :q! · pacman -Syu', 2600)
    mark('vim', 'VIM', ':q! escaped cleanly', 'degauss')
  })

  // 8. Future Viking 5x rapid grab -> WAKE UP samurai + Relic
  let vikN = 0
  let vikT = 0
  on(window, 'tv:viking', (e) => {
    if (!host.enabled() || (e as CustomEvent<{ action?: string }>).detail?.action !== 'grab') return
    vikN++
    clearTimeout(vikT)
    if (vikN >= 5) {
      vikN = 0
      mark('samurai', 'WAKE UP', 'we have a site to burn', 'relic')
      return
    }
    vikT = after(2200, () => (vikN = 0))
  })

  // 9. Contact privacy box 3x click -> RM -RF read-only fs
  multi(document.querySelector('[data-contact] .privacy'), 3, 1100, () => {
    eggSfx('warn')
    mark('rmrf', 'RM -RF', 'nice try — read-only fs', 'degauss')
  })

  // 10. Footer click (/dev/null) -> 2nd click triggers Blackwall Pulse
  const foot = document.querySelector<HTMLElement>('.foot-note')
  let footOrig: string | null = null
  let footT = 0
  on(foot, 'click', () => {
    if (!host.enabled() || !foot) return
    if (footOrig !== null) {
      mark('blackwall', 'BLACKWALL', 'trace purged // /dev/null', 'blackwall')
      return
    }
    footOrig = foot.textContent ?? ''
    foot.textContent = '0 cookies · 0 trackers · /dev/null'
    dispatchEvent(new CustomEvent('pixel:etch', { detail: foot }))
    eggSfx('devnull')
    dispatchEvent(new Event('hud:spike'))
    clearTimeout(footT)
    footT = after(2600, () => {
      if (footOrig !== null) {
        foot.textContent = footOrig
        dispatchEvent(new CustomEvent('pixel:etch', { detail: foot }))
      }
      footOrig = null
    })
  })

  // Bonus: empty field dblclick -> degauss; Konami & typed commands still work
  on(document, 'dblclick', (e) => {
    if (!host.enabled()) return
    const t = e.target instanceof Element ? e.target : null
    if (!t || t.closest('a, button, summary, [data-carousel-stage], h1, h2, [data-etch], [data-viking], .fig')) return
    dispatchEvent(new Event('hud:spike'))
    dispatchEvent(new Event('tv:degauss'))
    host.degauss()
  })

  let buf = ''
  let kIdx = 0
  on(window, 'keydown', (ev) => {
    const e = ev as KeyboardEvent
    if (!host.enabled() || e.ctrlKey || e.metaKey || e.altKey) return
    if (e.target instanceof Element && e.target.closest(TYPING)) return
    const expect = KONAMI[kIdx]
    if (expect && (e.key === expect || e.key.toLowerCase() === expect)) {
      if (++kIdx === KONAMI.length) {
        kIdx = 0
        eggSfx('konami')
        mark('konami', 'TTY0', 'kernel panic (jk)', 'degauss')
        return
      }
    } else kIdx = e.key === KONAMI[0] ? 1 : 0
    if (e.key.length !== 1) return
    buf = (buf + e.key.toLowerCase()).slice(-12)
    if (buf.endsWith('breach')) {
      buf = ''
      launchBreach()
    } else if (buf.endsWith('relic') || buf.endsWith('samurai')) {
      buf = ''
      mark('relic', 'RELIC', 'malfunction detected', 'relic')
    } else if (buf.endsWith('blackwall')) {
      buf = ''
      mark('blackwall', 'BLACKWALL', 'ice breach detected', 'blackwall')
    }
  })
  on(window, 'lang:changed', () => {
    clearTimeout(footT)
    footOrig = null
  })

  return () => {
    for (const off of offs) off()
    for (const id of timers) clearTimeout(id)
  }
}
