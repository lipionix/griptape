import en from './en.json'
import kk from './kk.json'
import ru from './ru.json'

export const locales = ['en', 'kk', 'ru'] as const
export type Locale = (typeof locales)[number]
export const defaultLocale: Locale = 'en'
/** og:locale / BCP 47 region per locale. */
export const ogLocale: Record<Locale, string> = { en: 'en_US', kk: 'kk_KZ', ru: 'ru_RU' }

type Leaves<T, P extends string = ''> = {
  [K in keyof T & string]: T[K] extends string ? `${P}${K}` : Leaves<T[K], `${P}${K}.`>
}[keyof T & string]
/** Every valid message key, derived from en.json (the source of truth). */
export type MessageKey = Leaves<typeof en>

const messages: Record<Locale, unknown> = { en, kk, ru }

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (locales as readonly string[]).includes(value)
}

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
