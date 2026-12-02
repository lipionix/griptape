/** Example effect: HUD text marked [data-scramble] inside the block decodes once (digital motion, HUD only). */
import type { EffectFactory } from '../types'

const GLYPHS = '█▓▒░#/<>_=+'

const scramble: EffectFactory = () => {
  let stop: (() => void) | undefined
  let restore: (() => void) | undefined
  return {
    mount(el, ctx) {
      if (ctx.reducedMotion) return
      const targets = [...el.querySelectorAll<HTMLElement>('[data-scramble]')].map((node) => ({
        node,
        text: node.textContent ?? '',
      }))
      if (!targets.length) return
      restore = () => {
        for (const { node, text } of targets) node.textContent = text
      }
      let elapsed = 0
      const tick = (_t: number, dt: number) => {
        elapsed += dt
        let done = true
        for (const { node, text } of targets) {
          const dur = Math.min(text.length * 0.024, 0.4) // 24 ms per char, max 400 ms
          const shown = Math.floor((elapsed / dur) * text.length)
          const out = [...text]
            .map((ch, i) => (i < shown || ch === ' ' ? ch : GLYPHS[(i * 7 + Math.floor(elapsed * 30)) % GLYPHS.length]))
            .join('')
          node.textContent = out
          if (shown < text.length) done = false
        }
        if (done) stop?.()
      }
      stop = ctx.ticker.add(tick, { fps: 30 })
    },
    destroy() {
      stop?.()
      restore?.()
    },
  }
}
export default scramble
