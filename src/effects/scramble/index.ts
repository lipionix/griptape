/** Example effect: HUD text marked [data-scramble] inside the block decodes once via overlay (zero layout shift). */
import type { EffectFactory } from '../types'

const GLYPHS = '#+=*01_X'

const scramble: EffectFactory = () => {
  let stop: (() => void) | undefined
  let restore: (() => void) | undefined
  return {
    mount(el, ctx) {
      if (ctx.reducedMotion) return
      const targets = [...el.querySelectorAll<HTMLElement>('[data-scramble]')].map((node) => ({
        node,
        text: (node.textContent ?? '').trim(),
      }))
      if (!targets.length) return
      restore = () => {
        for (const { node } of targets) node.removeAttribute('data-etch-live')
      }
      let elapsed = 0
      const tick = (_t: number, dt: number) => {
        elapsed += dt
        let done = true
        for (const { node, text } of targets) {
          const dur = Math.min(text.length * 0.024, 0.4) // 24 ms per char, max 400 ms
          const shown = Math.floor((elapsed / dur) * text.length)
          if (shown >= text.length) {
            node.removeAttribute('data-etch-live')
            continue
          }
          const out = [...text]
            .map((ch, i) => (i < shown || ch === ' ' ? ch : GLYPHS[(i * 7 + Math.floor(elapsed * 30)) % GLYPHS.length]))
            .join('')
          node.setAttribute('data-etch-live', out)
          done = false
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
