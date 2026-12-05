/** Lazy-loaded 8-node themed secrets hunt + CH-00 Service, tty1, CRT Pong, and tab signal gag. */
import { showOsd } from './remote'
import {
  applyModifiers,
  hasOpenDialog,
  type ModId,
  readSecretCopy,
  SECRETS,
  type SecretCtx,
  type SecretHost,
  type SecretId,
} from './secret-ui'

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
const SYNC_SEQ = [1, 4, 2] // 0-based band indices: 02 -> 05 -> 03

export function initEggs(host: SecretHost): () => void {
  const cs = getComputedStyle(document.documentElement)
  console.info(
    '%cCH-00 // SERVICE%c - 8 hidden nodes active. Press ` for tty1, or open channel 00 in the HUD menu.',
    `color:${cs.getPropertyValue('--color-signal').trim()};font-weight:700`,
    `color:${cs.getPropertyValue('--color-ink-2').trim()}`,
  )

  const found = new Set<SecretId>()
  const mods: Record<ModId, boolean> = { crown: false, lowg: false, kiroshi: false, overdrive: false }
  const offs: (() => void)[] = []
  const on = (el: EventTarget | null, ev: string, fn: (e: Event) => void) => {
    if (!el) return
    el.addEventListener(ev, fn)
    offs.push(() => el.removeEventListener(ev, fn))
  }

  const cyber = (kind: string, param = 0) => dispatchEvent(new CustomEvent('tv:cyber', { detail: { kind, param } }))
  const eggSfx = (kind: string) => dispatchEvent(new CustomEvent('tv:egg', { detail: { kind } }))

  const canMod = (id: ModId): boolean => {
    if (id === 'crown') return found.has('valhalla')
    if (id === 'lowg') return found.size >= 3
    if (id === 'kiroshi') return found.size >= 4
    return found.size >= SECRETS.length
  }

  const toggleMod = (id: ModId): boolean => {
    if (!canMod(id)) return false
    mods[id] = !mods[id]
    applyModifiers(mods)
    return mods[id]
  }

  const mark: SecretCtx['mark'] = (id, big, small, fx = 'glitch') => {
    const isNew = !found.has(id)
    found.add(id)
    if (id === 'valhalla' && isNew) {
      mods.crown = true
      applyModifiers(mods)
    }
    if (found.size >= 4 && !mods.kiroshi) {
      mods.kiroshi = true
      applyModifiers(mods)
    }
    if (found.size >= SECRETS.length && !mods.overdrive) {
      mods.overdrive = true
      applyModifiers(mods)
    }
    showOsd(big, small, { tone: 'egg', badge: `[${found.size}/${SECRETS.length}]` })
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

  const openBreach = () => {
    if (!host.enabled()) return
    void import('./breach').then((m) => m.openBreach((copy) => mark('breach', copy[2], copy[7], 'blackwall')))
  }
  const openService = () => {
    if (!host.enabled()) return
    void import('./service').then((m) => m.openServiceModal(ctx))
  }
  const openTty = () => {
    if (!host.enabled()) return
    void import('./tty').then((m) => m.openTtyModal(ctx))
  }
  const openPong = () => {
    if (!host.enabled()) return
    void import('./pong').then((m) => m.openPongModal(ctx))
  }

  const ctx: SecretCtx = {
    host,
    found,
    mods,
    mark,
    toggleMod,
    canMod,
    openService,
    openTty,
    openPong,
    openBreach,
  }

  // Entry points: HUD 00 service button, footer note, ~/cwd -> tty1, signal meter & red dot hold -> Breach
  const svcBtn = document.querySelector<HTMLButtonElement>('[data-service-open]')
  on(svcBtn, 'click', () => {
    svcBtn?.closest('details')?.removeAttribute('open')
    openService()
  })
  on(document.querySelector('.foot-note'), 'click', openService)

  const cwd = document.querySelector<HTMLElement>('[data-hud-cwd]')
  on(cwd, 'click', (e) => {
    if (!host.enabled()) return
    e.preventDefault()
    e.stopPropagation()
    openTty()
  })

  const meter = document.querySelector<HTMLElement>('[data-sig-meter]')
  if (meter) meter.dataset.breachTrigger = '1'
  on(meter, 'click', openBreach)

  const dot = document.querySelector<HTMLElement>('.brand .dot')
  let dotHold = 0
  on(dot, 'pointerdown', () => {
    if (!host.enabled()) return
    clearTimeout(dotHold)
    dotHold = window.setTimeout(openBreach, 650)
  })
  on(window, 'pointerup', () => clearTimeout(dotHold))

  // 1. CH-03 Learning: WAVE mode + bands 02 / 05 / 03
  const rack = document.querySelector<HTMLElement>('[data-rack]')
  const bands = [...document.querySelectorAll<HTMLElement>('[data-rack] [data-tune]')]
  let syncPos = 0
  for (let i = 0; i < bands.length; i++) {
    on(bands[i] ?? null, 'click', () => {
      if (!host.enabled() || rack?.dataset.wave !== '1') {
        syncPos = 0
        return
      }
      if (i === SYNC_SEQ[syncPos]) {
        syncPos++
        if (syncPos === SYNC_SEQ.length) {
          syncPos = 0
          eggSfx('ok')
          mark('sync', 'KERNEL SYNC', 'wave // 02-05-03 locked', 'degauss')
        }
      } else syncPos = i === SYNC_SEQ[0] ? 1 : 0
    })
  }

  // 2. CH-04 Life: flip all 5 specimen cards
  const flipped = new Set<number>()
  const deck = document.querySelector<HTMLElement>('[data-deck]')
  on(deck?.querySelector('[data-flip]') ?? null, 'click', () => {
    if (!host.enabled() || !deck) return
    const specs = [...deck.querySelectorAll<HTMLElement>('[data-specimen]')]
    const idx = specs.findIndex((s) => !s.hidden)
    if (idx >= 0) flipped.add(idx)
    if (specs.length > 0 && flipped.size >= specs.length && !found.has('deck')) {
      eggSfx('ok')
      mark('deck', 'DECK CLEARED', '5/5 cards inspected', 'glitch')
    }
  })

  // 3. CH-05 Music: play 3 distinct vinyl records
  const spun = new Set<number>()
  const noteVinyl = (idx: number | undefined) => {
    if (!host.enabled() || idx === undefined || idx < 0) return
    spun.add(idx)
    if (spun.size >= 3 && !found.has('vinyl')) {
      eggSfx('ok')
      mark('vinyl', 'B-SIDE LOCK', '3 records spun on deck', 'glitch')
    }
  }
  on(window, 'tv:vinyl-request', (e) => {
    const d = (e as CustomEvent<{ idx?: number; play?: boolean }>).detail
    if (d?.play) noteVinyl(d.idx)
  })
  on(window, 'tv:shelf', (e) => {
    const d = (e as CustomEvent<{ kind?: string; action?: string; idx?: number }>).detail
    if (d?.kind === 'vinyl' && (d.action === 'open' || d.action === 'step')) noteVinyl(d.idx)
  })

  // 4. CH-08 Projects: real text capture (selection or tty1 capture <word>)
  on(window, 'ch08:captured', (e) => {
    if (!host.enabled()) return
    const word = (e as CustomEvent<{ word?: string }>).detail?.word ?? ''
    eggSfx('ok')
    mark('capture', 'WORD CAPTURED', word || 'live buffer', 'glitch')
  })

  // 5. CH-09 Future: Viking 3 wall/ceiling bounces in a single throw -> red pixel crown
  let airBonks = 0
  on(window, 'tv:viking', (e) => {
    if (!host.enabled()) return
    const act = (e as CustomEvent<{ action?: string }>).detail?.action
    if (act === 'grab' || act === 'throw' || act === 'explode') airBonks = 0
    else if (act === 'bonk') {
      airBonks++
      if (airBonks >= 3 && !found.has('valhalla')) {
        airBonks = 0
        eggSfx('konami')
        mark('valhalla', 'VALHALLA AIR', '3x ricochet // crown unlocked', 'relic')
      }
    }
  })

  // Empty field dblclick -> degauss
  on(document, 'dblclick', (e) => {
    if (!host.enabled() || hasOpenDialog()) return
    const t = e.target instanceof Element ? e.target : null
    if (!t || t.closest('a, button, summary, [data-carousel-stage], h1, h2, [data-etch], [data-viking], .fig')) return
    dispatchEvent(new Event('hud:spike'))
    dispatchEvent(new Event('tv:degauss'))
    host.degauss()
  })

  // Keyboard: backtick -> tty1, double-0 -> CH-00 Service, Konami -> CRT Pong
  let kIdx = 0
  let lastZero = 0
  on(window, 'keydown', (ev) => {
    const e = ev as KeyboardEvent
    if (!host.enabled() || e.ctrlKey || e.metaKey || e.altKey || hasOpenDialog()) return
    if (e.target instanceof Element && e.target.closest(TYPING)) return
    if (e.key === '`' || e.key === '~') {
      e.preventDefault()
      openTty()
      return
    }
    if (e.key === '0') {
      const now = performance.now()
      if (now - lastZero < 420) {
        lastZero = 0
        e.preventDefault()
        openService()
        return
      }
      lastZero = now
    }
    const expect = KONAMI[kIdx]
    if (expect && (e.key === expect || e.key.toLowerCase() === expect)) {
      if (++kIdx === KONAMI.length) {
        kIdx = 0
        eggSfx('konami')
        openPong()
      }
    } else kIdx = e.key === KONAMI[0] ? 1 : 0
  })

  // Tab signal loss gag (respects live locale switches)
  let savedTitle = document.title
  let hiddenTitle = ''
  on(window, 'lang:changed', () => {
    savedTitle = document.title
  })
  on(document, 'visibilitychange', () => {
    if (!host.enabled()) return
    if (document.hidden) {
      savedTitle = document.title
      hiddenTitle = readSecretCopy().noSignal
      document.title = hiddenTitle
    } else if (hiddenTitle && document.title === hiddenTitle) {
      document.title = savedTitle
      hiddenTitle = ''
      host.glitch()
    }
  })

  return () => {
    clearTimeout(dotHold)
    for (const off of offs) off()
  }
}
