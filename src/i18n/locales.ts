/** The ONE list of locales. JSON-free so client code, config and scripts can import it. See docs/i18n.md. */
export const locales = ['en', 'kk', 'ru'] as const
export type Locale = (typeof locales)[number]
export type BreachCopy = [
  title: string,
  close: string,
  daemon: string,
  buffer: string,
  row: string,
  column: string,
  retry: string,
  uploaded: string,
  lockout: string,
]
export interface SecretCopy {
  title: string
  close: string
  decrypted: string
  locked: string
  mods: string
  on: string
  off: string
  ttyWelcome: string
  ttyRun: string
  pongTitle: string
  pongYou: string
  pongHint: string
  pongRestart: string
  pongLose: string
  pongWin: string
  noSignal: string
  clues: Record<string, [string, string]>
}
export const defaultLocale: Locale = 'en'
/** og:locale / BCP 47 region per locale. */
export const ogLocale: Record<Locale, string> = { en: 'en_US', kk: 'kk_KZ', ru: 'ru_RU' }
