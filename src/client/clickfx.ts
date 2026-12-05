/** Click-origin reactive feedback: directional micro-recoil + square CRT impact burst at exact click coordinates. */

const HIT_SELECTOR =
  'button:not(:disabled), a[href], summary, [data-pick], [data-band], [data-artist-jump], .pip, .nav-btn, .btn'

export function initClickFx(enabled: () => boolean): () => void {
  const pulse = document.createElement('div')
  pulse.className = 'hit-pulse brackets'
  pulse.setAttribute('aria-hidden', 'true')
  pulse.hidden = true
  document.body.append(pulse)

  let pulseTimer: number | undefined
  const timers = new WeakMap<HTMLElement, number>()

  const onDown = (e: PointerEvent) => {
    if (!enabled() || e.button !== 0) return
    if (e.target instanceof Element && e.target.closest('dialog')) return
    const target = e.target instanceof Element ? e.target.closest<HTMLElement>(HIT_SELECTOR) : null

    // Exact-coordinate square CRT burst
    pulse.hidden = false
    pulse.style.setProperty('--hx', `${Math.round(e.clientX)}px`)
    pulse.style.setProperty('--hy', `${Math.round(e.clientY)}px`)
    pulse.removeAttribute('data-pop')
    void pulse.offsetWidth
    pulse.setAttribute('data-pop', '')
    clearTimeout(pulseTimer)
    pulseTimer = window.setTimeout(() => {
      pulse.removeAttribute('data-pop')
      pulse.hidden = true
    }, 320)

    if (!target) return
    const r = target.getBoundingClientRect()
    if (r.width <= 0 || r.height <= 0) return
    const rx = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width))
    const ry = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height))
    const dx = ((0.5 - rx) * 6).toFixed(1)
    const dy = ((0.5 - ry) * 4).toFixed(1)
    const skew = ((rx - 0.5) * 4.5).toFixed(1)

    target.style.setProperty('--hit-dx', `${dx}px`)
    target.style.setProperty('--hit-dy', `${dy}px`)
    target.style.setProperty('--hit-skew', `${skew}deg`)
    target.removeAttribute('data-hit')
    void target.offsetWidth
    target.setAttribute('data-hit', '')

    clearTimeout(timers.get(target))
    timers.set(
      target,
      window.setTimeout(() => {
        target.removeAttribute('data-hit')
      }, 280),
    )
  }

  document.addEventListener('pointerdown', onDown, { passive: true })
  return () => {
    document.removeEventListener('pointerdown', onDown)
    clearTimeout(pulseTimer)
    pulse.remove()
  }
}
