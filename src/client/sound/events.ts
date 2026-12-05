/** Prioritized DOM delegation + window event wiring (D-59). Strict anti-double-trigger: 1 click -> at most 1 cue. */
import { prefs } from '../../lib/prefs'
import type { CueId } from './cues'
import type { SoundEngine } from './engine'
import { clamp } from './synth'
import type { VinylPlayer } from './vinyl'

const HOVER_TARGETS = 'a, button, summary, [data-cursor]:not(html)'
const ETCH_TARGETS = 'h1.name, .strip .h2, [data-mask], [data-etch], .card-title, .pt'
const SUPPRESS_CLICK =
  '[data-snd-toggle], a[data-jump], [data-ch-step], a[data-lang], details.menu summary, [data-carousel-stage], [data-session-clock], .foot-note, [data-viking], .shelf [data-prev], .shelf [data-next], .shelf [data-pip], .shelf [data-select], .shelf [data-inspect], .shelf [data-artist-jump], [data-vinyl-play], [data-copy], [data-service-open], [data-quiet-click]'

const SIMPLE_CLICKS: readonly [string, CueId][] = [
  ['.arch', 'learning.arch'],
  ['[data-pick],[data-next]', 'life.card.pick'],
  ['[data-artist-jump]', 'music.artist'],
  ['[data-cap-btn]', 'projects.capture'],
  ['a[target="_blank"]', 'ui.link'],
  [ETCH_TARGETS, 'ui.etch.click'],
  ['button,summary,.pip', 'ui.press'],
]

const panOf = (x: number) => clamp((x / Math.max(1, innerWidth) - 0.5) * 0.44, -0.22, 0.22)
const tuneIdx = (el: Element) => Math.max(0, [...document.querySelectorAll('[data-tune]')].indexOf(el))

export function bindSoundEvents(engine: SoundEngine, vinyl: VinylPlayer): () => void {
  const { play, animOk } = engine

  const onClick = (e: MouseEvent) => {
    const t = e.target instanceof Element ? e.target : null
    if (!t) return
    const pan = panOf(e.clientX)

    // 1. Suppressed controls (handled by dedicated window/custom events)
    if (t.closest(SUPPRESS_CLICK)) return

    // 2. Specific controls (first match wins)
    if (t.closest('[data-fx-toggle]')) return play(prefs.fxOn() ? 'ui.toggle.on' : 'ui.toggle.off', { pan })
    const modBtn = t.closest<HTMLButtonElement>('[data-mod-btn]')
    if (modBtn) return play(modBtn.getAttribute('aria-pressed') === 'true' ? 'ui.toggle.on' : 'ui.toggle.off', { pan })
    if (t.closest('[data-crt-dial]')) {
      const bars = document.querySelector<HTMLElement>('[data-crt-bars]')?.textContent ?? ''
      return play('ui.crt_dial', { param: Math.max(0, (bars.match(/▮/g)?.length ?? 3) - 1), pan })
    }
    const wave = t.closest<HTMLElement>('[data-set-wave]')
    if (wave) {
      const raw = wave.dataset.setWave ?? ''
      return play('learning.mode', {
        param: raw === 'wave' || raw === '1' ? 1 : raw === 'pulse' || raw === '2' ? 2 : 0,
        pan,
      })
    }
    const tune = t.closest<HTMLElement>('[data-tune]')
    if (tune) return play('learning.band', { param: 10 + tuneIdx(tune), pan })
    const flip = t.closest<HTMLElement>('[data-flip]')
    if (flip) return play('life.card.flip', { param: flip.getAttribute('aria-pressed') === 'true' ? 1 : 0, pan })
    for (const [sel, cue] of SIMPLE_CLICKS) if (t.closest(sel)) return play(cue, { pan })
    if (!t.closest('a,input,textarea,select')) play('ui.click_field', { pan })
  }

  let hovered: Element | null = null
  let hoveredTune: Element | null = null
  let hoveredEtch: Element | null = null
  const onOver = (e: PointerEvent) => {
    const touch = e.pointerType === 'touch'
    if (touch) return
    const t = e.target instanceof Element ? e.target : null
    const pan = panOf(e.clientX)

    const tune = t?.closest('[data-tune]') ?? null
    if (tune !== hoveredTune) {
      hoveredTune = tune
      if (tune) {
        play('learning.band', { param: tuneIdx(tune), dbOffset: -8, pan, touch })
        return
      }
    }

    const el = t?.closest(HOVER_TARGETS) ?? null
    if (el !== hovered) {
      hovered = el
      if (el) play('ui.tick', { pan, touch })
    }

    const etch = t?.closest('h1.name, .strip .h2, [data-etch]') ?? null
    if (etch !== hoveredEtch) {
      hoveredEtch = etch
      if (etch) play('ui.etch.spark', { pan, touch })
    }
  }

  let previewIdx = 0
  const menu = document.querySelector<HTMLDetailsElement>('details.menu')
  const onMenuToggle = () => menu && play(menu.open ? 'ui.menu.open' : 'ui.menu.close')

  const winEvs: [string, EventListener][] = [
    [
      'tv:jump',
      (e) => {
        vinyl.stop()
        play('channel.switch', { param: animOk() ? ((e as CustomEvent<{ ch?: number }>).detail?.ch ?? 0) : -1 })
      },
    ],
    ['lang:changed', () => play('ui.lang')],
    [
      'field:preview',
      (e) => {
        if (!(e as CustomEvent<unknown>).detail) return
        previewIdx = (previewIdx + 1) % 10
        play('channel.preview', { param: previewIdx })
      },
    ],
    ['tv:degauss', () => play('crt.degauss')],
    [
      'tv:modal',
      (e) => {
        const d = (e as CustomEvent<{ action?: string; kind?: string }>).detail
        if (d?.action === 'open') play(d.kind === 'tty' ? 'egg.tty' : 'ui.menu.open')
        else if (d?.action === 'close') play('ui.menu.close')
      },
    ],
    [
      'tv:egg',
      (e) => {
        const k = (e as CustomEvent<{ kind?: string }>).detail?.kind
        if (k === 'konami' || k === 'tty' || k === 'devnull') play(`egg.${k}`)
        else if (k === 'ok' || k === 'ping' || k === 'warn')
          play('egg.cmd', { param: k === 'ok' ? 0 : k === 'ping' ? 1 : 2 })
      },
    ],
    [
      'tv:shelf',
      (e) => {
        const d = (
          e as CustomEvent<{
            kind: 'vinyl' | 'cassette' | 'book'
            action: 'step' | 'open' | 'close' | 'drag'
            idx?: number
            dir?: -1 | 1
            pan?: number
            silent?: boolean
          }>
        ).detail
        if (!d) return
        const k = d.kind === 'cassette' ? 'vhs' : d.kind
        if (d.kind === 'vinyl') {
          if (d.action === 'close') vinyl.stop()
          else if (d.action !== 'drag' && d.idx !== undefined) vinyl.play(d.idx, d.action === 'step')
        }
        if (d.silent) return
        if (d.action === 'drag') play('shelf.drag', { param: k === 'vinyl' ? 0 : k === 'vhs' ? 1 : 2, pan: d.pan })
        else if (d.action === 'step') play(`shelf.${k}.step`, { dir: d.dir, pan: d.pan })
        else play(`shelf.${k}.open`, { param: d.action === 'close' ? 1 : 0, pan: d.pan })
      },
    ],
    [
      'tv:vinyl-play',
      (e) => {
        const d = (e as CustomEvent<{ idx?: number; play?: boolean }>).detail
        if (d?.play && d.idx !== undefined) vinyl.play(d.idx)
        else vinyl.stop()
      },
    ],
    [
      'tv:pong',
      (e) => {
        const d = (e as CustomEvent<{ action: 'bounce' | 'bonk'; pan?: number }>).detail
        if (d) play(`viking.${d.action}`, { pan: d.pan })
      },
    ],
    [
      'tv:viking',
      (e) => {
        const d = (e as CustomEvent<{ action: 'grab' | 'throw' | 'hop' | 'bounce' | 'bonk' | 'explode'; pan?: number }>)
          .detail
        if (d)
          play(d.action === 'hop' ? 'viking.throw' : `viking.${d.action}`, {
            param: d.action === 'hop' ? 1 : 0,
            pan: d.pan,
          })
      },
    ],
    [
      'tv:cyber',
      (e) => {
        const d = (
          e as CustomEvent<{ kind: 'relic' | 'blackwall' | 'kiroshi' | 'breach' | 'holocall'; param?: number }>
        ).detail
        if (d) play(`cyber.${d.kind}`, { param: d.param })
      },
    ],
  ]
  document.addEventListener('click', onClick)
  addEventListener('pointerover', onOver, { passive: true })
  for (const [n, fn] of winEvs) addEventListener(n, fn)
  menu?.addEventListener('toggle', onMenuToggle)

  return () => {
    document.removeEventListener('click', onClick)
    removeEventListener('pointerover', onOver)
    for (const [n, fn] of winEvs) removeEventListener(n, fn)
    menu?.removeEventListener('toggle', onMenuToggle)
  }
}
