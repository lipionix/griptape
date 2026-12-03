/** Prioritized DOM delegation + window event wiring (D-59). Strict anti-double-trigger: 1 click -> at most 1 cue. */
import { prefs } from '../../lib/prefs'
import type { SoundEngine } from './engine'
import { clamp } from './synth'

const HOVER_TARGETS = 'a, button, summary, [data-cursor]:not(html)'
const ETCH_TARGETS = 'h1.name, .strip .h2, [data-mask], [data-etch], .card-title, .pt'
const SUPPRESS_CLICK =
  '[data-snd-toggle], a[data-jump], [data-ch-step], a[data-lang], details.menu summary, [data-carousel-stage], [data-session-clock], .foot-note, [data-viking], .shelf [data-prev], .shelf [data-next], .shelf [data-pip], .shelf [data-select]'

const panOf = (x: number) => clamp((x / Math.max(1, innerWidth) - 0.5) * 0.44, -0.22, 0.22)

export function bindSoundEvents(engine: SoundEngine): () => void {
  const { play, animOk } = engine

  const onClick = (e: MouseEvent) => {
    const t = e.target instanceof Element ? e.target : null
    if (!t) return
    const pan = panOf(e.clientX)

    // 1. Suppressed controls (handled by dedicated window/custom events)
    if (t.closest(SUPPRESS_CLICK)) return

    // 2. Specific controls (first match wins)
    if (t.closest('[data-fx-toggle]')) {
      play(prefs.fxOn() ? 'ui.toggle.on' : 'ui.toggle.off', { pan })
      return
    }
    if (t.closest('[data-crt-dial]')) {
      const bars = document.querySelector<HTMLElement>('[data-crt-bars]')?.textContent ?? ''
      const step = Math.max(0, (bars.match(/▮/g)?.length ?? 3) - 1)
      play('ui.crt_dial', { param: step, pan })
      return
    }
    if (t.closest('[data-copy]')) return
    const wave = t.closest<HTMLElement>('[data-set-wave]')
    if (wave) {
      const raw = wave.dataset.setWave ?? ''
      const mode = raw === 'wave' || raw === '1' ? 1 : raw === 'pulse' || raw === '2' ? 2 : 0
      play('learning.mode', { param: mode, pan })
      return
    }
    const tune = t.closest<HTMLElement>('[data-tune]')
    if (tune) {
      const all = [...document.querySelectorAll('[data-tune]')]
      const idx = Math.max(0, all.indexOf(tune))
      play('learning.band', { param: 10 + idx, pan })
      return
    }
    if (t.closest('.arch')) {
      play('learning.arch', { pan })
      return
    }
    const flip = t.closest<HTMLElement>('[data-flip]')
    if (flip) {
      const back = flip.getAttribute('aria-pressed') === 'true'
      play('life.card.flip', { param: back ? 1 : 0, pan })
      return
    }
    if (t.closest('[data-pick], [data-next]')) {
      play('life.card.pick', { pan })
      return
    }
    if (t.closest('[data-artist-jump]')) {
      play('music.artist', { pan })
      return
    }
    if (t.closest('[data-cap-btn]')) {
      play('projects.capture', { pan })
      return
    }
    if (t.closest('a[target="_blank"]')) {
      play('ui.link', { pan })
      return
    }

    // 3. Pixel-etch headings
    if (t.closest(ETCH_TARGETS)) {
      play('ui.etch.click', { pan })
      return
    }

    // 4. Fallback interactive
    if (t.closest('button, summary, .pip')) {
      play('ui.press', { pan })
      return
    }

    // 5. Empty background field click
    if (!t.closest('a, input, textarea, select')) {
      play('ui.click_field', { pan })
    }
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
        const all = [...document.querySelectorAll('[data-tune]')]
        play('learning.band', { param: Math.max(0, all.indexOf(tune)), dbOffset: -8, pan, touch })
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

  const onJump = (e: Event) => {
    const ch = (e as CustomEvent<{ ch?: number }>).detail?.ch ?? 0
    play('channel.switch', { param: animOk() ? ch : -1 })
  }
  const onPowerOff = () => play('power.off')
  const onPowerOn = () => play('power.on')
  const onLang = () => play('ui.lang')
  const onDegauss = () => play('crt.degauss')

  let previewIdx = 0
  const onPreview = (e: Event) => {
    const detail = (e as CustomEvent<unknown>).detail
    if (!detail) return
    previewIdx = (previewIdx + 1) % 10
    play('channel.preview', { param: previewIdx })
  }

  const onEgg = (e: Event) => {
    const kind = (e as CustomEvent<{ kind?: string }>).detail?.kind
    if (kind === 'konami') play('egg.konami')
    else if (kind === 'tty') play('egg.tty')
    else if (kind === 'devnull') play('egg.devnull')
    else if (kind === 'ping') play('egg.cmd', { param: 1 })
    else if (kind === 'warn') play('egg.cmd', { param: 2 })
    else if (kind === 'ok') play('egg.cmd', { param: 0 })
  }

  const onShelf = (e: Event) => {
    const d = (
      e as CustomEvent<{
        kind: 'vinyl' | 'cassette' | 'book'
        action: 'step' | 'open' | 'close' | 'drag'
        dir?: -1 | 1
        pan?: number
      }>
    ).detail
    if (!d) return
    const k = d.kind === 'cassette' ? 'vhs' : d.kind
    if (d.action === 'drag') {
      play('shelf.drag', { param: k === 'vinyl' ? 0 : k === 'vhs' ? 1 : 2, pan: d.pan })
    } else if (d.action === 'step') {
      play(`shelf.${k}.step`, { dir: d.dir, pan: d.pan })
    } else {
      play(`shelf.${k}.open`, { param: d.action === 'close' ? 1 : 0, pan: d.pan })
    }
  }

  const onViking = (e: Event) => {
    const d = (e as CustomEvent<{ action: 'grab' | 'throw' | 'hop' | 'bounce' | 'bonk'; pan?: number }>).detail
    if (!d) return
    if (d.action === 'hop') play('viking.throw', { param: 1, pan: d.pan })
    else play(`viking.${d.action}`, { pan: d.pan })
  }

  const onCyber = (e: Event) => {
    const d = (e as CustomEvent<{ kind: 'relic' | 'blackwall' | 'kiroshi' | 'breach' | 'holocall'; param?: number }>)
      .detail
    if (!d) return
    play(`cyber.${d.kind}`, { param: d.param })
  }

  const menu = document.querySelector<HTMLDetailsElement>('details.menu')
  const onMenuToggle = () => {
    if (!menu) return
    play(menu.open ? 'ui.menu.open' : 'ui.menu.close')
  }

  document.addEventListener('click', onClick)
  addEventListener('pointerover', onOver, { passive: true })
  addEventListener('tv:jump', onJump)
  addEventListener('tv:power-off', onPowerOff)
  addEventListener('tv:power-on', onPowerOn)
  addEventListener('lang:changed', onLang)
  addEventListener('field:preview', onPreview)
  addEventListener('tv:degauss', onDegauss)
  addEventListener('tv:egg', onEgg)
  addEventListener('tv:shelf', onShelf)
  addEventListener('tv:viking', onViking)
  addEventListener('tv:cyber', onCyber)
  menu?.addEventListener('toggle', onMenuToggle)

  return () => {
    document.removeEventListener('click', onClick)
    removeEventListener('pointerover', onOver)
    removeEventListener('tv:jump', onJump)
    removeEventListener('tv:power-off', onPowerOff)
    removeEventListener('tv:power-on', onPowerOn)
    removeEventListener('lang:changed', onLang)
    removeEventListener('field:preview', onPreview)
    removeEventListener('tv:degauss', onDegauss)
    removeEventListener('tv:egg', onEgg)
    removeEventListener('tv:shelf', onShelf)
    removeEventListener('tv:viking', onViking)
    removeEventListener('tv:cyber', onCyber)
    menu?.removeEventListener('toggle', onMenuToggle)
  }
}
