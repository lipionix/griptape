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
  const main = document.getElementById('main')
  let active = channels[0]

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue
        const changed = active !== e.target
        active = e.target as HTMLElement
        for (const c of channels) c.dataset.activeCh = String(c === active)
        for (const a of document.querySelectorAll<HTMLAnchorElement>('[data-nav]')) {
          a.setAttribute('aria-current', String(a.dataset.nav === active?.id))
        }
        const hudCh = document.querySelector<HTMLElement>('[data-hud-ch]')
        if (hudCh && active.dataset.channel) {
          hudCh.textContent = `${hudCh.dataset.prefix ?? 'CH'}-${active.dataset.channel} ${active.dataset.name ?? ''}`
          if (changed) dispatchEvent(new CustomEvent('pixel:etch', { detail: hudCh }))
        }
        if (changed) {
          const h2 = active.querySelector<HTMLElement>('.strip .h2')
          if (h2) dispatchEvent(new CustomEvent('pixel:etch', { detail: h2 }))
        }
        try {
          opts.onChannel(JSON.parse(active.dataset.program || '{}'))
        } catch {
          /* ignore bad program */
        }
      }
    },
    { root: main, rootMargin: '0px -40% 0px -40%' },
  )
  for (const c of channels) io.observe(c)

  /** Scroll the reel (main), never the document. offsetLeft is relative to main. */
  function align(id: string) {
    if (!main) return
    if (id === 'top') {
      main.scrollTo({ left: 0, behavior: 'instant' })
      return
    }
    const section = document.getElementById(id)
    if (!(section instanceof HTMLElement)) return
    let left = 0
    let el: HTMLElement | null = section
    let reached = false
    while (el && el !== main) {
      left += el.offsetLeft
      const next: Element | null = el.offsetParent
      if (!(next instanceof HTMLElement)) break
      el = next
      if (el === main) reached = true
    }
    if (!reached) {
      left = section.getBoundingClientRect().left - main.getBoundingClientRect().left + main.scrollLeft
    }
    main.scrollTo({ left, behavior: 'instant' })
  }

  /** Jump to #id (or 'top') as a channel switch: VCR view transition when motion is allowed. */
  function jump(id: string) {
    const target = id === 'top' ? document.body : document.getElementById(id)
    if (!target) return
    const go = () => {
      align(id)
      history.pushState(null, '', `#${id}`)
      ;(target.closest('section') ?? main)?.focus({ preventScroll: true })
    }
    opts.onJump(id === 'top' ? (channels[0] ?? null) : target.closest<HTMLElement>('section[data-channel]'))
    if (opts.motion() && 'startViewTransition' in document) {
      const root = document.documentElement
      root.dataset.switch = 'channel'
      const done = () => {
        delete root.dataset.switch
      }
      try {
        document.startViewTransition(go).finished.then(done, done)
      } catch {
        done()
        go()
      }
    } else go()
  }

  document.addEventListener('click', (e) => {
    const step = (e.target as Element).closest<HTMLButtonElement>('[data-ch-step]')
    if (step && channels.length) {
      const idx = Math.max(0, active ? channels.indexOf(active) : 0)
      const next = channels[(idx + Number(step.dataset.chStep) + channels.length) % channels.length]
      if (next) jump(next.id)
      return
    }
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[data-jump]')
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return
    if (!document.getElementById(a.hash.slice(1)) && a.hash !== '#top') return
    e.preventDefault()
    a.closest('details')?.removeAttribute('open')
    jump(a.hash.slice(1))
  })

  // language links: prefetch other locales so switching is near-instant, keep #hash on click
  const prefetched = new Set<string>()
  const prefetch = (url: string) => {
    if (prefetched.has(url)) return
    prefetched.add(url)
    const link = document.createElement('link')
    link.rel = 'prefetch'
    link.href = url
    link.as = 'document'
    document.head.append(link)
  }
  document.querySelectorAll<HTMLAnchorElement>('a[data-lang]').forEach((a) => {
    const base = `/${a.dataset.lang}/`
    if (a.getAttribute('aria-current') !== 'true') {
      a.addEventListener('pointerenter', () => prefetch(base), { passive: true })
      a.addEventListener('focus', () => prefetch(base), { passive: true })
      setTimeout(() => prefetch(base), 800)
    }
    a.addEventListener('click', () => {
      const hash = location.hash || (active && active !== channels[0] ? `#${active.id}` : '')
      a.href = `${base}${hash}`
      prefs.setLocale(a.dataset.lang ?? 'en')
    })
  })

  // vertical wheel turns the reel unless a scroller under the pointer still has room that way
  document.addEventListener(
    'wheel',
    (e) => {
      if (!main || e.ctrlKey || e.metaKey) return
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? main.clientWidth : 1
      const dx = e.deltaX * unit
      const dy = e.deltaY * unit
      if (dx === 0 && dy === 0) return
      const start = e.target instanceof Element ? e.target : null
      const row = start ? sideRow(start, main, dx, dy) : null
      if (row) {
        e.preventDefault()
        row.scrollLeft += dx + dy
        return
      }
      if (start && leavesScroll(start, main, dx, dy)) return
      e.preventDefault()
      main.scrollLeft += dx + dy
    },
    { passive: false },
  )

  function fromHash() {
    const id = location.hash.slice(1)
    if (id === 'top' || channels.some((c) => c.id === id)) align(id)
  }
  fromHash()
  addEventListener('popstate', fromHash)

  // sections are focus targets for jumps
  for (const c of channels) c.setAttribute('tabindex', '-1')
  return { channels, jump, active: () => active }
}

/** A sideways shelf under the pointer. A vertical wheel moves it until the row ends, then the reel. */
function sideRow(start: Element, main: HTMLElement, dx: number, dy: number) {
  const vertical = Math.abs(dy) >= Math.abs(dx)
  if (!vertical) return null
  let el: Element | null = start
  while (el && el !== main) {
    if (el instanceof HTMLElement) {
      const style = getComputedStyle(el)
      const x = /auto|scroll|overlay/.test(style.overflowX)
      const y = /auto|scroll|overlay/.test(style.overflowY)
      if (x && !y && el.scrollWidth > el.clientWidth + 1) {
        if (dy > 0 && el.scrollLeft + el.clientWidth < el.scrollWidth - 1) return el
        if (dy < 0 && el.scrollLeft > 0) return el
      }
    }
    el = el.parentElement
  }
  return null
}

/** Let the event through when a channel (or a nested scroller) can still move on the wheel's axis. */
function leavesScroll(start: Element, main: HTMLElement, dx: number, dy: number) {
  const vertical = Math.abs(dy) >= Math.abs(dx)
  let el: Element | null = start
  while (el && el !== main) {
    if (el instanceof HTMLElement && canTake(el, vertical, dx, dy)) return true
    el = el.parentElement
  }
  return false
}

function canTake(el: HTMLElement, vertical: boolean, dx: number, dy: number) {
  const style = getComputedStyle(el)
  if (vertical) {
    if (!/auto|scroll|overlay/.test(style.overflowY)) return false
    // The footer clearance is not a second page. A few leftover pixels must not eat the wheel.
    const slack = 48
    if (dy > 0) return el.scrollTop + el.clientHeight < el.scrollHeight - slack
    if (dy < 0) return el.scrollTop > slack
    return false
  }
  if (!/auto|scroll|overlay/.test(style.overflowX)) return false
  if (dx > 0) return el.scrollLeft + el.clientWidth < el.scrollWidth - 1
  if (dx < 0) return el.scrollLeft > 0
  return false
}
