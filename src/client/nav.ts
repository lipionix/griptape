/** Channel navigation: active channel tracking, view-transition jumps, language links that keep the position. */
import { prefs } from '../lib/prefs'
import type { FieldProgram } from '../lib/program'

export interface NavOpts {
  onChannel: (program: FieldProgram) => void
  /** A real jump (link, remote key): glitch, OSD, click sound. Not plain scrolling. */
  onJump: (section: HTMLElement | null) => void
  motion: () => boolean
}

export function initNav(opts: NavOpts) {
  const channels = [...document.querySelectorAll<HTMLElement>('section[data-channel]')]
  let active = channels[0]

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue
        active = e.target as HTMLElement
        for (const a of document.querySelectorAll<HTMLAnchorElement>('[data-nav]')) {
          a.setAttribute('aria-current', String(a.dataset.nav === active?.id))
        }
        try {
          opts.onChannel(JSON.parse(active.dataset.program || '{}'))
        } catch {
          /* ignore bad program */
        }
      }
    },
    { rootMargin: '-50% 0px -50% 0px' },
  )
  for (const c of channels) io.observe(c)

  /** Jump to #id (or 'top') as a channel switch: VCR view transition when motion is allowed. */
  function jump(id: string) {
    const target = id === 'top' ? document.body : document.getElementById(id)
    if (!target) return
    const go = () => {
      if (id === 'top') scrollTo({ top: 0, behavior: 'instant' })
      else target.scrollIntoView({ behavior: 'instant', block: 'start' })
      history.pushState(null, '', `#${id}`)
      ;(target.closest('section') ?? document.getElementById('main'))?.focus({ preventScroll: true })
    }
    opts.onJump(id === 'top' ? (channels[0] ?? null) : target.closest<HTMLElement>('section[data-channel]'))
    if (opts.motion() && 'startViewTransition' in document) document.startViewTransition(go)
    else go()
  }

  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[data-jump]')
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return
    if (!document.getElementById(a.hash.slice(1)) && a.hash !== '#top') return
    e.preventDefault()
    a.closest('details')?.removeAttribute('open')
    jump(a.hash.slice(1))
  })

  // language links: keep the current channel as #hash, remember the choice for "/"
  document.querySelectorAll<HTMLAnchorElement>('a[data-lang]').forEach((a) => {
    a.addEventListener('click', () => {
      const hash = location.hash || (active && active !== channels[0] ? `#${active.id}` : '')
      a.href = `/${a.dataset.lang}/${hash}`
      prefs.setLocale(a.dataset.lang ?? 'en')
    })
  })

  // sections are focus targets for jumps
  for (const c of channels) c.setAttribute('tabindex', '-1')
  return { channels, jump, active: () => active }
}
