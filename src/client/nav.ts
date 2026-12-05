/** Channel navigation: active channel tracking, view-transition jumps, instant language switching. */
import type { FieldProgram } from '../lib/program'
import { ticker } from '../lib/ticker'
import { initLangSwitch } from './lang'

export interface NavOpts {
  onChannel: (program: FieldProgram, changed: boolean) => void
  /** A real jump (link, remote key): glitch, OSD, click sound. Not plain scrolling. */
  onJump: (section: HTMLElement | null) => void
  motion: () => boolean
}

export function initNav(opts: NavOpts) {
  const channels = [...document.querySelectorAll<HTMLElement>('section[data-channel]')]
  const main = document.getElementById('main')
  let active = channels[0]

  function setActive(next: HTMLElement, fromJump = false) {
    const changed = active !== next
    active = next
    for (const c of channels) {
      c.dataset.activeCh = String(c === active)
      if (c === active && fromJump) c.dataset.jumped = '1'
      else if (c !== active) delete c.dataset.jumped
    }
    for (const a of document.querySelectorAll<HTMLAnchorElement>('[data-nav]')) {
      a.setAttribute('aria-current', String(a.dataset.nav === active.id))
    }
    const hudCh = document.querySelector<HTMLElement>('[data-hud-ch]')
    if (hudCh && active.dataset.channel) {
      const code = `${hudCh.dataset.prefix ?? 'CH'}-${active.dataset.channel}`
      const name = active.dataset.name ?? ''
      const hudCode = hudCh.querySelector<HTMLElement>('[data-hud-code]')
      const hudName = hudCh.querySelector<HTMLElement>('[data-hud-name]')
      if (hudCode && hudName) {
        hudCode.textContent = code
        hudName.textContent = name
      } else {
        hudCh.textContent = `${code} ${name}`
      }
      if (changed) dispatchEvent(new CustomEvent('pixel:etch', { detail: hudCode ?? hudCh }))
    }
    const cwd = document.querySelector<HTMLElement>('[data-hud-cwd]')
    if (cwd && active.id) {
      cwd.textContent = `~/${active.id}`
      if (changed) dispatchEvent(new CustomEvent('pixel:etch', { detail: cwd }))
    }
    if (changed) {
      const h2 = active.querySelector<HTMLElement>('.strip .h2')
      if (h2) dispatchEvent(new CustomEvent('pixel:etch', { detail: h2 }))
    }
    try {
      opts.onChannel(JSON.parse(active.dataset.program || '{}'), changed)
    } catch {
      /* ignore bad program */
    }
  }

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue
        setActive(e.target as HTMLElement)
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

  let switchTimer: number | undefined
  let stopSwitchFrame: (() => void) | undefined

  /** Jump to #id (or 'top') as a channel switch: zero-snapshot directional CRT lock + WebGL tear. */
  function jump(id: string, stepDir?: number) {
    const target = id === 'top' ? document.body : document.getElementById(id)
    if (!target) return
    const section = id === 'top' ? (channels[0] ?? null) : target.closest<HTMLElement>('section[data-channel]')
    const fromIdx = active ? channels.indexOf(active) : 0
    const toIdx = section ? channels.indexOf(section) : 0
    const dir = (stepDir !== undefined ? stepDir >= 0 : toIdx >= fromIdx) ? 'next' : 'prev'
    const root = document.documentElement

    align(id)
    history.pushState(null, '', `#${id}`)
    if (section) setActive(section, true)
    ;(section ?? main)?.focus({ preventScroll: true })
    opts.onJump(section)

    if (opts.motion()) {
      clearTimeout(switchTimer)
      stopSwitchFrame?.()
      delete root.dataset.switch
      stopSwitchFrame = ticker.add(() => {
        stopSwitchFrame?.()
        stopSwitchFrame = undefined
        root.dataset.switch = dir
        switchTimer = window.setTimeout(() => {
          delete root.dataset.switch
        }, 400)
      })
    }
  }

  document.addEventListener('click', (e) => {
    const step = (e.target as Element).closest<HTMLButtonElement>('[data-ch-step]')
    if (step && channels.length) {
      const delta = Number(step.dataset.chStep)
      const idx = Math.max(0, active ? channels.indexOf(active) : 0)
      const next = channels[(idx + delta + channels.length) % channels.length]
      if (next) jump(next.id, delta)
      return
    }
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[data-jump]')
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return
    if (!document.getElementById(a.hash.slice(1)) && a.hash !== '#top') return
    e.preventDefault()
    a.closest('details')?.removeAttribute('open')
    jump(a.hash.slice(1))
  })

  // instant in-place language switching (prefetched HTML morph, keeps WebGL + active channel)
  initLangSwitch(
    () => active,
    () => channels[0],
  )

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
      if (start?.closest('.shelf[data-live] [data-carousel-stage]')) return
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
