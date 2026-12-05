/** Channel remote: 1-9 = channels 0-8, 0 = channel 10, PageUp/PageDown = prev/next. FX OFF turns the shortcuts off (WCAG 2.1.4). */
import type { initNav } from './nav'

type Nav = ReturnType<typeof initNav>
const TYPING = 'input, textarea, select, [contenteditable]:not([contenteditable="false"])'

export function initRemote(nav: Nav, enabled: () => boolean) {
  addEventListener('keydown', (e) => {
    if (!enabled() || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return
    if (document.querySelector('dialog[open]')) return
    if (e.target instanceof Element && e.target.closest(TYPING)) return
    const list = nav.channels
    const at = Math.max(0, list.indexOf(nav.active() ?? list[0] ?? document.body))
    let to = -1
    if (/^[1-9]$/.test(e.key)) to = Number(e.key) - 1
    else if (e.key === '0') to = 9
    else if (e.key === 'PageDown') to = Math.min(list.length - 1, at + 1)
    else if (e.key === 'PageUp') to = Math.max(0, at - 1)
    const target = list[to]
    if (!target) return
    e.preventDefault()
    nav.jump(to === 0 ? 'top' : target.id)
  })
}

export interface OsdOptions {
  tone?: 'channel' | 'egg'
  badge?: string
}

/** On-screen display, top right (CH-0N + name, or easter-egg readout + [X/N]); mounts inside open <dialog> so Top Layer never hides it. */
export function showOsd(big: string, small: string, opts?: OsdOptions) {
  const osd = document.querySelector<HTMLElement>('[data-osd]')
  if (!osd) return
  const host = document.querySelector<HTMLDialogElement>('dialog[open]') ?? document.body
  if (osd.parentElement !== host) host.append(osd)
  osd.dataset.tone = opts?.tone ?? 'channel'
  osd.textContent = big
  const sub = document.createElement('small')
  const msg = document.createElement('span')
  msg.textContent = small
  sub.append(msg)
  if (opts?.badge) {
    const badge = document.createElement('span')
    badge.className = 'osd-badge'
    badge.textContent = opts.badge
    sub.append(badge)
  }
  osd.append(sub)
  osd.removeAttribute('data-show')
  void osd.offsetWidth // restart the animation
  osd.setAttribute('data-show', '')
}

/** OSD text for a channel section: `CH-03` + its nav name. */
export function osdChannel(section: HTMLElement | null) {
  const prefix = document.querySelector<HTMLElement>('[data-osd]')?.dataset.prefix ?? 'CH'
  if (section) showOsd(`${prefix}-${section.dataset.channel ?? ''}`, section.dataset.name ?? '', { tone: 'channel' })
}
