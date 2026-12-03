/** Locale-dependent text that lives next to its data (src/blocks/<id>/data.ts). See docs/content.md. */
import type { Locale } from './locales'

/** One string per locale. A missing locale is a type error; an empty one fails the build (pick). */
export type L10n = Readonly<Record<Locale, string>>

/** Placeholder marker for facts only the owner can give. Counted by check:dist; fatal with RELEASE=1. */
const TODO = 'TODO(owner)'
export const isTodo = (value: string) => value.startsWith(TODO)

/** Text for a locale. Throws at build time on empty text so a forgotten translation cannot ship. */
export function pick(text: L10n, locale: Locale): string {
  const value = text[locale]
  if (!value?.trim()) throw new Error(`l10n: empty "${locale}" text (${JSON.stringify(text).slice(0, 60)})`)
  return value
}
