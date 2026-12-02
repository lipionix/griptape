/** Browser storage allowlist. Adding a key requires owner approval + privacy statement update. */
const KEYS = { fx: 'fx', locale: 'locale' } as const // localStorage
const SESSION_KEYS = { introSeen: 'intro-seen' } as const // sessionStorage

function read(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* private mode: ignore */
  }
}

export const prefs = {
  fxOn: () => read(KEYS.fx) !== 'off',
  setFx(on: boolean) {
    write(KEYS.fx, on ? 'on' : 'off')
    document.documentElement.dataset.fx = on ? 'on' : 'off'
  },
  setLocale(l: string) {
    write(KEYS.locale, l)
  },
  /** Intro plays once per session (backlog F-01). */
  introSeen(): boolean {
    try {
      return sessionStorage.getItem(SESSION_KEYS.introSeen) === '1'
    } catch {
      return true
    }
  },
  setIntroSeen() {
    try {
      sessionStorage.setItem(SESSION_KEYS.introSeen, '1')
    } catch {
      /* private mode: ignore */
    }
  },
}
