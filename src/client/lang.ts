/** Instant in-place locale switcher: prefetches sibling locale HTML and morphs text/attributes with zero reload. */
import { prefs } from '../lib/prefs'

const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'CANVAS', 'SVG'])
const SKIP_ATTRS = ['data-session-clock', 'data-crt-bars', 'data-readout', 'data-almaty-clock', 'data-hud-cwd']
const SYNC_ATTRS = [
  'aria-label',
  'title',
  'alt',
  'data-name',
  'data-prefix',
  'data-on',
  'data-off',
  'data-title',
  'data-sub',
  'data-note',
  'data-quotes',
  'data-pages-label',
  'data-label-open',
  'data-label-close',
  'data-play-label',
  'data-stop-label',
  'data-breach-copy',
  'data-secret-copy',
] as const

const base = import.meta.env.BASE_URL.replace(/\/$/, '')
const cache = new Map<string, Promise<Document>>()

function loadDoc(lang: string): Promise<Document> {
  const existing = cache.get(lang)
  if (existing) return existing
  const p = fetch(`${base}/${lang}/`, { credentials: 'same-origin' })
    .then((r) => {
      if (!r.ok) throw new Error(String(r.status))
      return r.text()
    })
    .then((html) => new DOMParser().parseFromString(html, 'text/html'))
  p.catch(() => cache.delete(lang))
  cache.set(lang, p)
  return p
}

function shouldSkip(el: Element): boolean {
  if (SKIP_TAGS.has(el.tagName)) return true
  for (const attr of SKIP_ATTRS) if (el.hasAttribute(attr)) return true
  return false
}

function syncNode(live: Element, src: Element) {
  if (shouldSkip(live) || shouldSkip(src)) return

  for (const attr of SYNC_ATTRS) {
    const val = src.getAttribute(attr)
    if (val !== null) live.setAttribute(attr, val)
  }

  // Sync direct text nodes in lockstep
  const liveTexts: Text[] = []
  const srcTexts: Text[] = []
  for (const n of live.childNodes) if (n.nodeType === Node.TEXT_NODE) liveTexts.push(n as Text)
  for (const n of src.childNodes) if (n.nodeType === Node.TEXT_NODE) srcTexts.push(n as Text)
  const tCount = Math.min(liveTexts.length, srcTexts.length)
  for (let i = 0; i < tCount; i++) {
    const lt = liveTexts[i]
    const st = srcTexts[i]
    if (lt && st && lt.nodeValue !== st.nodeValue) lt.nodeValue = st.nodeValue
  }

  // Recurse into matching element children
  const liveKids = live.children
  const srcKids = src.children
  const eCount = Math.min(liveKids.length, srcKids.length)
  for (let i = 0; i < eCount; i++) {
    const lk = liveKids[i]
    const sk = srcKids[i]
    if (lk && sk && lk.tagName === sk.tagName) syncNode(lk, sk)
  }
}

export function initLangSwitch(getActive: () => HTMLElement | undefined, firstChannel: () => HTMLElement | undefined) {
  const links = [...document.querySelectorAll<HTMLAnchorElement>('a[data-lang]')]
  if (!links.length) return

  // Warm the in-memory parsed HTML cache for sibling locales after idle
  const warm = (lang: string) => {
    void loadDoc(lang)
  }
  const idle = 'requestIdleCallback' in window ? window.requestIdleCallback : (cb: () => void) => setTimeout(cb, 400)
  idle(() => {
    for (const a of links) {
      const lang = a.dataset.lang
      if (lang && lang !== document.documentElement.lang) warm(lang)
    }
  })

  for (const a of links) {
    const lang = a.dataset.lang
    if (!lang) continue
    a.addEventListener('pointerenter', () => warm(lang), { passive: true })
    a.addEventListener('focus', () => warm(lang), { passive: true })

    a.addEventListener('click', (e) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const active = getActive()
      const hash = location.hash || (active && active !== firstChannel() ? `#${active.id}` : '')
      const targetUrl = `${base}/${lang}/${hash}`
      a.href = targetUrl
      prefs.setLocale(lang)
      if (lang === document.documentElement.lang) {
        e.preventDefault()
        return
      }
      e.preventDefault()
      void loadDoc(lang)
        .then((doc) => {
          document.documentElement.lang = lang
          document.title = doc.title
          const desc = doc.querySelector('meta[name="description"]')?.getAttribute('content')
          if (desc) document.querySelector('meta[name="description"]')?.setAttribute('content', desc)

          const pairs: [string, string][] = [
            ['a.skip', 'a.skip'],
            ['header.hud', 'header.hud'],
            ['main#main', 'main#main'],
            ['footer.site-foot', 'footer.site-foot'],
            ['[data-osd]', '[data-osd]'],
          ]
          for (const [selA, selB] of pairs) {
            const la = document.querySelector(selA)
            const sb = doc.querySelector(selB)
            if (la && sb) syncNode(la, sb)
          }

          // Sync aria-current on language links
          for (const link of links) {
            if (link.dataset.lang === lang) link.setAttribute('aria-current', 'true')
            else link.removeAttribute('aria-current')
          }

          // Re-sync live toggle labels from updated data-on / data-off and shelf inspect buttons
          for (const sel of ['[data-fx-toggle]', '[data-snd-toggle]']) {
            const btn = document.querySelector<HTMLButtonElement>(sel)
            if (!btn) continue
            const on = btn.getAttribute('aria-pressed') === 'true'
            btn.textContent = (on ? btn.dataset.on : btn.dataset.off) ?? btn.textContent
          }
          for (const btn of document.querySelectorAll<HTMLButtonElement>('[data-inspect]')) {
            const open = btn.getAttribute('aria-pressed') === 'true'
            btn.textContent = (open ? btn.dataset.labelClose : btn.dataset.labelOpen) ?? btn.textContent
          }

          // Re-sync HUD active channel label
          const cur = getActive()
          const hudCh = document.querySelector<HTMLElement>('[data-hud-ch]')
          if (hudCh && cur?.dataset.channel) {
            const code = `${hudCh.dataset.prefix ?? 'CH'}-${cur.dataset.channel}`
            const name = cur.dataset.name ?? ''
            const hudCode = hudCh.querySelector<HTMLElement>('[data-hud-code]')
            const hudName = hudCh.querySelector<HTMLElement>('[data-hud-name]')
            if (hudCode && hudName) {
              hudCode.textContent = code
              hudName.textContent = name
            } else {
              hudCh.textContent = `${code} ${name}`
            }
            dispatchEvent(new CustomEvent('pixel:etch', { detail: hudCode ?? hudCh }))
          }

          // Morph visible display heading with Omarchy pixel-etch
          const heading = cur?.querySelector<HTMLElement>('h1.name, .strip .h2')
          if (heading) dispatchEvent(new CustomEvent('pixel:etch', { detail: heading }))

          history.replaceState(null, '', targetUrl)
          dispatchEvent(new CustomEvent('lang:changed', { detail: lang }))
        })
        .catch(() => {
          location.href = targetUrl
        })
    })
  }
}
