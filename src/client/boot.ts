/** Client entry (loaded by Base.astro). Order: prefs -> tier -> nav -> field -> effects. */

import { loadEffects } from '../effects/loader'
import type { ScreenApi } from '../gl/screen'
import { defaultLocale, locales } from '../i18n/locales'
import { bindPointer } from '../lib/pointer'
import { prefs } from '../lib/prefs'
import type { FieldProgram } from '../lib/program'
import { ticker } from '../lib/ticker'
import { detectTier, type TierInfo } from '../lib/tier'
import { readTokens } from '../lib/tokens'
import { initClickFx } from './clickfx'
import { initEtch } from './etch'
import { initNav } from './nav'
import { syncReadout } from './readout'
import { initRemote, osdChannel } from './remote'
import { initShelves } from './shelf'

const root = document.documentElement
const locale = locales.find((l) => l === root.lang) ?? defaultLocale
let info: TierInfo = detectTier(prefs.fxPref())
let screen: ScreenApi | undefined
let fieldErr = ''
let program: FieldProgram = {}
let stopEffects: (() => void) | undefined

const fxActive = () => info.tier !== 'static'
function syncRootAttrs() {
  root.dataset.tier = info.tier
  if (fxActive() && matchMedia('(prefers-reduced-motion: reduce)').matches) root.dataset.fxForce = '1'
  else delete root.dataset.fxForce
}
syncRootAttrs()

async function startField() {
  if (!info.webgl || prefs.fxPref() === 'off') return
  let canvas = document.querySelector<HTMLCanvasElement>('canvas[data-field]')
  if (!canvas) return
  // a canvas whose context was destroyed cannot get a new one: replace it
  if (canvas.dataset.used) {
    const fresh = canvas.cloneNode() as HTMLCanvasElement
    delete fresh.dataset.used
    canvas.replaceWith(fresh)
    canvas = fresh
  }
  canvas.dataset.used = '1'
  await document.fonts.ready
  try {
    const { mountScreen } = await import('../gl/screen')
    screen = mountScreen(canvas, {
      tier: info.tier,
      tokens: readTokens(),
      animate: info.webglAnim,
      softwareGl: info.softwareGl,
      ...(root.dataset.intro ? { introT0: performance.now() } : {}),
      onLost: () => {
        screen = undefined
        root.dataset.field = 'off'
      },
    })
    fieldErr = ''
    info = { ...info, renderer: screen.renderer, softwareGl: screen.softwareGl }
    screen.setProgram(program)
    root.dataset.field = 'on'
    if (info.webglAnim) bindPointer()
  } catch (err) {
    fieldErr = err instanceof Error ? err.message : String(err)
    console.warn('field disabled:', err)
    root.dataset.field = 'off'
  }
}

function stopField() {
  screen?.destroy()
  screen = undefined
  root.dataset.field = 'off'
}

function startEffects() {
  stopEffects?.()
  stopEffects = loadEffects({
    tier: info.tier,
    reducedMotion: info.reducedMotion,
    webgl: info.webgl,
    tokens: readTokens(),
    ticker,
    locale,
    field: () => screen,
  })
}

// F-01 boot: CSS runs it (motion.css); here we end it, skip it on input, or cancel it in static tier
const SKIP = ['keydown', 'pointerdown', 'wheel', 'touchstart'] as const
let stopIntroEnd: (() => void) | undefined
let introTimer: number | undefined
function endIntro() {
  clearTimeout(introTimer)
  delete root.dataset.intro
  screen?.endIntro()
  for (const e of SKIP) removeEventListener(e, endIntro)
  stopIntroEnd?.()
  stopIntroEnd = undefined
}
function runIntro() {
  endIntro()
  if (!fxActive()) return
  root.dataset.intro = '1'
  for (const e of SKIP) addEventListener(e, endIntro, { passive: true })
  const main = document.querySelector('main')
  const onAnimEnd = (e: AnimationEvent) => e.animationName === 'intro-show' && endIntro()
  main?.addEventListener('animationend', onAnimEnd)
  stopIntroEnd = () => main?.removeEventListener('animationend', onAnimEnd)
  introTimer = window.setTimeout(endIntro, 2500)
}
if (root.dataset.intro) info.tier === 'static' ? endIntro() : runIntro()

// FX toggle
const fxBtn = document.querySelector<HTMLButtonElement>('[data-fx-toggle]')
function paintFx() {
  if (!fxBtn) return
  const on = fxActive()
  fxBtn.textContent = (on ? fxBtn.dataset.on : fxBtn.dataset.off) ?? ''
  fxBtn.setAttribute('aria-pressed', String(on))
}
fxBtn?.addEventListener('click', () => {
  const on = !fxActive()
  prefs.setFx(on)
  info = detectTier(on ? 'on' : 'off')
  syncRootAttrs()
  paintFx()
  stopField()
  if (on) {
    runIntro()
    void startField()
  } else endIntro()
  startEffects()
  syncCursor()
  syncReadout(readoutOn())
})
paintFx()

const nav = initNav({
  onChannel: (p, changed) => {
    program = p
    screen?.setProgram(p)
    if (changed) screen?.invalidate()
  },
  onJump: (section) => {
    const ch = Number(section?.dataset.channel ?? 0)
    dispatchEvent(new CustomEvent('tv:jump', { detail: { ch } }))
    if (!fxActive()) return
    screen?.tune()
    osdChannel(section)
  },
  motion: fxActive,
})
addEventListener('field:preview', (e) => {
  const detail = (e as CustomEvent<FieldProgram | null>).detail
  screen?.setProgram(detail ?? program)
})
addEventListener('lang:changed', () => {
  screen?.setProgram(program)
  screen?.invalidate(120)
  if (fxActive()) screen?.glitch()
})
document.querySelector<HTMLButtonElement>('[data-session-clock]')?.addEventListener('click', () => {
  if (!fxActive()) return
  dispatchEvent(new Event('hud:spike'))
  dispatchEvent(new Event('tv:degauss'))
  screen?.degauss()
})
const CRT_STEPS: [number, string][] = [
  [0.2, '▮▯▯▯'],
  [0.5, '▮▮▯▯'],
  [0.75, '▮▮▮▯'],
  [1, '▮▮▮▮'],
]
let crtIdx = 2
document.querySelector<HTMLButtonElement>('[data-crt-dial]')?.addEventListener('click', () => {
  crtIdx = (crtIdx + 1) % CRT_STEPS.length
  const [val, bars] = CRT_STEPS[crtIdx] ?? [0.75, '▮▮▮▯']
  root.style.setProperty('--crt', String(val))
  const b = document.querySelector<HTMLElement>('[data-crt-bars]')
  if (b) b.textContent = bars
  screen?.setCrt(val)
})
initRemote(nav, fxActive)
initEtch(fxActive)
initClickFx(fxActive)

// W-05 sound: opt-in, default off, never autoplays (starts on the toggle click or the first gesture)
const sndBtn = document.querySelector<HTMLButtonElement>('[data-snd-toggle]')
let stopSound: (() => void) | undefined
let soundGeneration = 0
function paintSnd() {
  if (!sndBtn) return
  const on = prefs.sndOn()
  sndBtn.textContent = (on ? sndBtn.dataset.on : sndBtn.dataset.off) ?? ''
  sndBtn.setAttribute('aria-pressed', String(on))
}
async function syncSound(generation = ++soundGeneration): Promise<void> {
  stopSound?.()
  stopSound = undefined
  delete sndBtn?.dataset.waiting // browsers allow audio only after a gesture; blink until then
  if (!prefs.sndOn()) return
  try {
    const m = await import('./sound')
    if (generation !== soundGeneration || !prefs.sndOn()) return
    stopSound = m.startSound()
  } catch (error) {
    if (generation !== soundGeneration) return
    prefs.setSnd(false)
    paintSnd()
    console.error('Unable to start sound system', error)
  }
}
sndBtn?.addEventListener('click', () => {
  prefs.setSnd(!prefs.sndOn())
  paintSnd()
  void syncSound()
})
addEventListener('tv:vinyl-request', (e) => {
  const generation = ++soundGeneration
  const d = (e as CustomEvent<{ idx?: number; play?: boolean }>).detail
  if (!d?.play) {
    if (stopSound) dispatchEvent(new CustomEvent('tv:vinyl-play', { detail: { play: false } }))
    return
  }
  if (!prefs.sndOn()) {
    prefs.setSnd(true)
    paintSnd()
  }
  void (stopSound ? Promise.resolve() : syncSound(generation)).then(() =>
    generation === soundGeneration && prefs.sndOn() && stopSound
      ? dispatchEvent(new CustomEvent('tv:vinyl-play', { detail: d }))
      : undefined,
  )
})
paintSnd()
if (prefs.sndOn() && sndBtn) sndBtn.dataset.waiting = ''
if (prefs.sndOn())
  for (const e of ['pointerdown', 'keydown'] as const)
    addEventListener(e, () => stopSound || void syncSound(), { once: true, passive: true })

const readoutOn = () => fxActive() && !matchMedia('(pointer: coarse)').matches

// F-02 cursor reticle: fine pointer + animated tier only; native cursor until it mounts
let stopCursor: (() => void) | undefined
let cursorGen = 0
function syncCursor() {
  stopCursor?.()
  stopCursor = undefined
  const gen = ++cursorGen
  if (info.tier === 'static' || !matchMedia('(hover: hover) and (pointer: fine)').matches) return
  void import('./cursor').then((m) => {
    if (gen === cursorGen) stopCursor = m.mountCursor(readTokens().cellPx)
  })
}

const loadEggs = () =>
  void import('./eggs').then((m) =>
    m.initEggs({
      enabled: fxActive,
      degauss: () => screen?.degauss(),
      glitch: () => screen?.glitch(),
      relic: () => screen?.relic(),
      blackwall: () => screen?.blackwall(),
      jump: (id) => nav.jump(id),
    }),
  )
const afterPaint: (cb: () => void) => void =
  'requestIdleCallback' in window
    ? (cb) => window.requestIdleCallback(cb, { timeout: 1500 })
    : (cb) => setTimeout(cb, 50)
afterPaint(() => {
  void startField()
  setTimeout(() => {
    startEffects()
    syncCursor()
    syncReadout(readoutOn())
  }, 60)
  setTimeout(loadEggs, 160)
})
initShelves()

// debug: ?debug exposes window.__field() -> { tier, reason, fps, webgl, softwareGl, reducedMotion, renderer, error }
if (new URLSearchParams(location.search).has('debug')) {
  ;(window as unknown as { __field: () => unknown }).__field = () => ({
    tier: info.tier,
    reason: info.reason,
    fps: screen?.fps ?? 0,
    webgl: info.webgl,
    softwareGl: info.softwareGl,
    reducedMotion: info.reducedMotion,
    renderer: info.renderer,
    ...(fieldErr ? { error: fieldErr } : {}),
  })
}
