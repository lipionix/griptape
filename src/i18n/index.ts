import en from './en.json'
import kk from './kk.json'
import type { BreachCopy, Locale, SecretCopy } from './locales'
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

export function getBreachCopy(locale: Locale): BreachCopy {
  const t = useT(locale)
  return [
    t('cyber.breach.title'),
    t('cyber.breach.close'),
    t('cyber.breach.daemon'),
    t('cyber.breach.buffer'),
    t('cyber.breach.row'),
    t('cyber.breach.column'),
    t('cyber.breach.retry'),
    t('cyber.breach.uploaded'),
    t('cyber.breach.lockout'),
  ]
}

export function getSecretCopy(locale: Locale): SecretCopy {
  const t = useT(locale)
  return {
    title: t('cyber.secrets.title'),
    close: t('cyber.secrets.close'),
    decrypted: t('cyber.secrets.decrypted'),
    locked: t('cyber.secrets.locked'),
    mods: t('cyber.secrets.mods'),
    on: t('cyber.secrets.on'),
    off: t('cyber.secrets.off'),
    ttyWelcome: t('cyber.secrets.tty_welcome'),
    ttyRun: t('cyber.secrets.tty_run'),
    pongTitle: t('cyber.secrets.pong_title'),
    pongYou: t('cyber.secrets.pong_you'),
    pongHint: t('cyber.secrets.pong_hint'),
    pongRestart: t('cyber.secrets.pong_restart'),
    pongLose: t('cyber.secrets.pong_lose'),
    pongWin: t('cyber.secrets.pong_win'),
    noSignal: t('cyber.secrets.no_signal'),
    clues: {
      sync: [t('cyber.secrets.c_sync'), t('cyber.secrets.d_sync')],
      deck: [t('cyber.secrets.c_deck'), t('cyber.secrets.d_deck')],
      vinyl: [t('cyber.secrets.c_vinyl'), t('cyber.secrets.d_vinyl')],
      capture: [t('cyber.secrets.c_capture'), t('cyber.secrets.d_capture')],
      valhalla: [t('cyber.secrets.c_valhalla'), t('cyber.secrets.d_valhalla')],
      breach: [t('cyber.secrets.c_breach'), t('cyber.secrets.d_breach')],
      vim: [t('cyber.secrets.c_vim'), t('cyber.secrets.d_vim')],
      pong: [t('cyber.secrets.c_pong'), t('cyber.secrets.d_pong')],
    },
  }
}

const base = import.meta.env.BASE_URL.replace(/\/$/, '')

/** Prefix a root-relative path with Astro's configured base path (no-op at "/"). */
export const withBase = (path: string) => `${base}${path.startsWith('/') ? path : `/${path}`}`

/** Path of a locale's page; always ends with "/". */
export const localePath = (locale: Locale) => withBase(`/${locale}/`)
