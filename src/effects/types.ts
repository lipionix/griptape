import type { Locale } from '../i18n' // type-only: no JSON in the client bundle
import type { FieldHost } from '../lib/field'
import type { ticker } from '../lib/ticker'
import type { Tier } from '../lib/tier'
import type { Tokens } from '../lib/tokens'

/** What every effect receives. Read-only. */
export interface EffectContext {
  tier: Tier
  reducedMotion: boolean
  webgl: boolean
  tokens: Tokens
  ticker: typeof ticker
  locale: Locale
  /** The live field, if mounted (it mounts late and can be replaced): re-read every frame. */
  field: () => FieldHost | undefined
}

/**
 * Effect lifecycle. Only mount and destroy are required.
 * Rules: no own requestAnimationFrame (use ctx.ticker), free everything in destroy().
 */
export interface Effect {
  mount(el: HTMLElement, ctx: EffectContext): void | Promise<void>
  pause?(): void
  resume?(): void
  destroy(): void
}

/** Each src/effects/<name>/index.ts default-exports a factory. */
export type EffectFactory = () => Effect
