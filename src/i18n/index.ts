import en from './en.json'
import kk from './kk.json'
import type { Locale } from './locales'
import ru from './ru.json'

export { type Locale, locales, ogLocale } from './locales'

type Leaves<T, P extends string = ''> = {
  [K in keyof T & string]: T[K] extends string ? `${P}${K}` : Leaves<T[K], `${P}${K}.`>
}[keyof T & string]
/** Every valid message key, derived from en.json (the source of truth). */
export type MessageKey = Leaves<typeof en>

const messages: Record<Locale, unknown> = { en, kk, ru }

/** Returns t(key) for a locale. Missing keys throw at build time (check:i18n catches them earlier). */
export function useT(locale: Locale) {
  return (key: MessageKey): string => {
    let node: unknown = messages[locale]
    for (const part of key.split('.')) node = (node as Record<string, unknown> | undefined)?.[part]
    if (typeof node !== 'string') throw new Error(`i18n: missing "${key}" in ${locale}.json`)
    return node
  }
}

/** Path of a locale's page; always ends with "/". */
export const localePath = (locale: Locale) => `/${locale}/`
