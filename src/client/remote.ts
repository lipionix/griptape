/** Channel remote: 1-9 = channel N, PageUp/PageDown = prev/next. FX OFF turns the shortcuts off (WCAG 2.1.4). */
import type { initNav } from './nav'

type Nav = ReturnType<typeof initNav>
const TYPING = 'input, textarea, select, [contenteditable]:not([contenteditable="false"])'

export function initRemote(nav: Nav, enabled: () => boolean) {
  addEventListener('keydown', (e) => {
    if (!enabled() || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return
    if (e.target instanceof Element && e.target.closest(TYPING)) return
    const list = nav.channels
    const at = Math.max(0, list.indexOf(nav.active() ?? list[0] ?? document.body))
    let to = -1
    if (/^[1-9]$/.test(e.key)) to = Number(e.key) - 1
    else if (e.key === 'PageDown') to = Math.min(list.length - 1, at + 1)
    else if (e.key === 'PageUp') to = Math.max(0, at - 1)
    const target = list[to]
    if (!target) return
    e.preventDefault()
    nav.jump(to === 0 ? 'top' : target.id)
  })
}

/** Big CH-0N on-screen display, top right; fades by CSS (motion.css). */
export function showOsd(section: HTMLElement | null) {
  const osd = document.querySelector<HTMLElement>('[data-osd]')
  if (!osd || !section) return
  osd.textContent = `${osd.dataset.prefix ?? 'CH'}-${section.dataset.channel ?? ''}`
  const name = document.createElement('small')
  name.textContent = section.dataset.name ?? ''
  osd.append(name)
  osd.removeAttribute('data-show')
  void osd.offsetWidth // restart the animation
  osd.setAttribute('data-show', '')
}
