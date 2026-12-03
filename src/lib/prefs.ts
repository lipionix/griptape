/** Browser storage allowlist. Adding a key requires owner approval + privacy statement update. */
const KEYS = { fx: 'fx', locale: 'locale', snd: 'snd' } as const // localStorage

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
  sndOn: () => read(KEYS.snd) === 'on', // default off
  setSnd(on: boolean) {
    write(KEYS.snd, on ? 'on' : 'off')
  },
  setLocale(l: string) {
    write(KEYS.locale, l)
  },
}
