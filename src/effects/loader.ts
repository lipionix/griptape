/** Lazy-loads per-block effects named by <section data-effect="name">. */
import type { Effect, EffectContext, EffectFactory } from './types'

const modules = import.meta.glob<{ default: EffectFactory }>('./*/index.ts')

export function loadEffects(ctx: EffectContext): () => void {
  const live: { el: HTMLElement; fx?: Effect; visible: boolean }[] = []
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const item = live.find((l) => l.el === e.target)
        if (!item) continue
        item.visible = e.isIntersecting
        if (e.isIntersecting && !item.fx) void start(item)
        else if (item.fx) (e.isIntersecting ? item.fx.resume : item.fx.pause)?.call(item.fx)
      }
    },
    { rootMargin: '100% 100%' },
  )

  async function start(item: (typeof live)[number]) {
    const name = item.el.dataset.effect
    const load = modules[`./${name}/index.ts`]
    if (!load) {
      console.warn(`effect "${name}" not found in src/effects/`)
      return
    }
    const fx = (await load()).default()
    item.fx = fx
    await fx.mount(item.el, ctx)
    if (!item.visible) fx.pause?.()
  }

  if (ctx.tier !== 'static') {
    document.querySelectorAll<HTMLElement>('[data-effect]').forEach((el) => {
      if (!el.dataset.effect) return
      live.push({ el, visible: false })
      io.observe(el)
    })
  }
  return () => {
    io.disconnect()
    for (const l of live) l.fx?.destroy()
  }
}
