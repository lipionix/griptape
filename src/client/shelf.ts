// Media shelf DOM controller: active index, artist jump, counter, inspect/play toggle, keyboard nav, pixel:etch.
export function initShelves() {
  for (const shelf of document.querySelectorAll<HTMLElement>('.shelf')) {
    const infos = [...shelf.querySelectorAll<HTMLElement>('[data-info]')]
    const trackSlots = [...shelf.querySelectorAll<HTMLElement>('[data-track-slot]')]
    const cards = [...shelf.querySelectorAll<HTMLButtonElement>('[data-select]')]
    const artists = [...shelf.querySelectorAll<HTMLButtonElement>('[data-artist-jump]')]
    const inspectBtn = shelf.querySelector<HTMLButtonElement>('[data-inspect]')
    const counter = shelf.querySelector<HTMLElement>('[data-counter-cur]')
    const count = infos.length
    const kind = (shelf.dataset.media as 'vinyl' | 'vhs' | 'book' | undefined) ?? 'vinyl'
    const syncInspectBtn = (open: boolean) => {
      if (!inspectBtn) return
      inspectBtn.setAttribute('aria-pressed', String(open))
      const label = open ? inspectBtn.dataset.labelClose : inspectBtn.dataset.labelOpen
      if (label) inspectBtn.textContent = label
    }
    const setActive = (next: number, emitSound = true) => {
      const prev = Number(shelf.dataset.active || 0)
      const idx = ((next % count) + count) % count
      shelf.dataset.active = String(idx)
      if (counter) counter.textContent = String(idx + 1).padStart(2, '0')
      if (emitSound && idx !== prev) {
        const dir: -1 | 1 = next < prev ? -1 : 1
        dispatchEvent(new CustomEvent('tv:shelf', { detail: { kind, action: 'step', idx, dir } }))
      }
      for (let i = 0; i < infos.length; i++) {
        const el = infos[i]
        const active = i === idx
        if (el) {
          el.dataset.active = String(active)
          el.inert = !active
          if (active) el.removeAttribute('aria-hidden')
          else el.setAttribute('aria-hidden', 'true')
          if (active) {
            el.removeAttribute('data-enter')
            void el.offsetWidth
            el.setAttribute('data-enter', '')
            const titleEl = el.querySelector<HTMLElement>('.pt')
            if (titleEl) dispatchEvent(new CustomEvent('pixel:etch', { detail: titleEl }))
          }
        }
        const slot = trackSlots[i]
        if (slot) {
          slot.dataset.active = String(active)
          slot.inert = !active
          if (active) slot.removeAttribute('aria-hidden')
          else slot.setAttribute('aria-hidden', 'true')
        }
        cards[i]?.setAttribute('aria-pressed', String(active))
      }
      const li = shelf.querySelector<HTMLElement>(`li[data-idx="${idx}"]`)
      const creator = li?.dataset.sub
      for (const b of artists) b.setAttribute('aria-pressed', String(b.dataset.artist === creator))
      shelf.dispatchEvent(new CustomEvent('shelf:change', { detail: idx }))
      shelf.dispatchEvent(
        new CustomEvent('shelf:select', { bubbles: true, detail: { kind, index: idx, id: li?.dataset.item ?? '' } }),
      )
    }
    const cur = () => Number(shelf.dataset.active || 0)
    shelf.querySelector('[data-prev]')?.addEventListener('click', () => setActive(cur() - 1))
    shelf.querySelector('[data-next]')?.addEventListener('click', () => setActive(cur() + 1))
    inspectBtn?.addEventListener('click', () => shelf.dispatchEvent(new CustomEvent('shelf:toggle-open')))
    shelf.addEventListener('shelf:play', (e) => syncInspectBtn((e as CustomEvent<{ playing: boolean }>).detail.playing))
    for (let i = 0; i < cards.length; i++) cards[i]?.addEventListener('click', () => setActive(i))
    for (const b of artists) b.addEventListener('click', () => setActive(Number(b.dataset.artistJump || 0)))
    shelf.addEventListener('shelf:set', (e) => setActive((e as CustomEvent<number>).detail, false))
    shelf.querySelector('[data-carousel-stage]')?.addEventListener('keydown', (e) => {
      const k = (e as KeyboardEvent).key
      const bookOpen = kind === 'book' && shelf.dataset.open === 'true'
      if (k === 'ArrowLeft' || k === 'ArrowUp') {
        e.preventDefault()
        if (bookOpen) shelf.dispatchEvent(new CustomEvent('shelf:flip', { detail: -1 }))
        else setActive(cur() - 1)
      } else if (k === 'ArrowRight' || k === 'ArrowDown') {
        e.preventDefault()
        if (bookOpen) shelf.dispatchEvent(new CustomEvent('shelf:flip', { detail: 1 }))
        else setActive(cur() + 1)
      } else if (k === 'Home' && !bookOpen) {
        e.preventDefault()
        setActive(0)
      } else if (k === 'End' && !bookOpen) {
        e.preventDefault()
        setActive(count - 1)
      } else if (k === 'Enter' || k === ' ') {
        e.preventDefault()
        shelf.dispatchEvent(new CustomEvent('shelf:toggle-open'))
      } else if (k === 'Escape' && shelf.dataset.open === 'true') {
        e.preventDefault()
        shelf.dispatchEvent(new CustomEvent('shelf:toggle-open'))
      }
    })

    for (const btn of shelf.querySelectorAll<HTMLButtonElement>('[data-vinyl-play]')) {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.vinylPlay)
        const play = btn.getAttribute('aria-pressed') !== 'true' && btn.getAttribute('aria-busy') !== 'true'
        shelf.dispatchEvent(new CustomEvent('shelf:open', { detail: play }))
        dispatchEvent(new CustomEvent('tv:vinyl-request', { detail: { idx, play } }))
      })
    }
  }

  addEventListener('tv:vinyl-state', (e) => {
    const d = (e as CustomEvent<{ idx: number; pending?: number }>).detail
    if (!d) return
    for (const b of document.querySelectorAll<HTMLButtonElement>('[data-vinyl-play]')) {
      const on = Number(b.dataset.vinylPlay) === d.idx
      const waiting = d.pending === Number(b.dataset.vinylPlay)
      b.setAttribute('aria-pressed', String(on))
      b.toggleAttribute('aria-busy', waiting)
      const g = b.querySelector('.track-glyph')
      if (g) g.textContent = on ? '■' : '▶'
      b.setAttribute('aria-label', `${on ? b.dataset.stopLabel : b.dataset.playLabel}: ${b.dataset.trackName}`)
    }
    if (d.idx < 0 && (d.pending ?? -1) < 0) {
      for (const shelf of document.querySelectorAll<HTMLElement>('.shelf[data-media="vinyl"][data-open="true"]')) {
        shelf.dispatchEvent(new CustomEvent('shelf:open', { detail: { open: false, emit: false } }))
      }
    }
  })
}
