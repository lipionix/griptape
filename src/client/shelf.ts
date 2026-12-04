// Media shelf DOM controller: active index, artist jump, counter, inspect/play toggle, keyboard nav, pixel:etch.
export function initShelves() {
  for (const shelf of document.querySelectorAll<HTMLElement>('.shelf')) {
    const infos = [...shelf.querySelectorAll<HTMLElement>('[data-info]')]
    const cards = [...shelf.querySelectorAll<HTMLButtonElement>('[data-select]')]
    const artists = [...shelf.querySelectorAll<HTMLButtonElement>('[data-artist-jump]')]
    const inspectBtn = shelf.querySelector<HTMLButtonElement>('[data-inspect]')
    const counter = shelf.querySelector<HTMLElement>('[data-counter-cur]')
    const spread = shelf.querySelector<HTMLElement>('[data-book-spread]')
    const bookPages = spread ? [...spread.querySelectorAll<HTMLElement>('[data-book-idx]')] : []
    const count = infos.length
    const kind = (shelf.dataset.media as 'vinyl' | 'vhs' | 'book' | undefined) ?? 'vinyl'
    const syncInspectBtn = (open: boolean) => {
      if (spread) spread.hidden = !open
      if (!inspectBtn) return
      inspectBtn.setAttribute('aria-pressed', String(open))
      const label = open ? inspectBtn.dataset.labelClose : inspectBtn.dataset.labelOpen
      if (label) inspectBtn.textContent = label
    }
    const stepQuote = (dir: -1 | 1) => {
      const page = bookPages[Number(shelf.dataset.active || 0)]
      if (!page) return
      const qs = [...page.querySelectorAll<HTMLElement>('[data-quote]')]
      if (qs.length < 2) return
      const next = (((Number(page.dataset.qIdx || 0) + dir) % qs.length) + qs.length) % qs.length
      page.dataset.qIdx = String(next)
      for (let i = 0; i < qs.length; i++) {
        const q = qs[i]
        if (q) q.hidden = i !== next
      }
      const curEl = page.querySelector<HTMLElement>('[data-q-cur]')
      if (curEl) curEl.textContent = String(next + 1).padStart(2, '0')
      shelf.dispatchEvent(new CustomEvent('shelf:flip', { detail: dir }))
      dispatchEvent(new CustomEvent('tv:shelf', { detail: { kind, action: 'step', dir } }))
    }
    const setActive = (next: number, emitSound = true) => {
      const prev = Number(shelf.dataset.active || 0)
      const idx = ((next % count) + count) % count
      shelf.dataset.active = String(idx)
      if (counter) counter.textContent = String(idx + 1).padStart(2, '0')
      if (emitSound && idx !== prev) {
        const dir: -1 | 1 = next < prev ? -1 : 1
        dispatchEvent(new CustomEvent('tv:shelf', { detail: { kind, action: 'step', dir } }))
      }
      for (let i = 0; i < infos.length; i++) {
        const el = infos[i]
        if (!el) continue
        el.hidden = i !== idx
        if (i === idx) {
          el.removeAttribute('data-enter')
          void el.offsetWidth
          el.setAttribute('data-enter', '')
          const titleEl = el.querySelector<HTMLElement>('.pt')
          if (titleEl) dispatchEvent(new CustomEvent('pixel:etch', { detail: titleEl }))
        }
        cards[i]?.setAttribute('aria-pressed', String(i === idx))
        const bp = bookPages[i]
        if (bp) bp.hidden = i !== idx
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
    inspectBtn?.addEventListener('click', () => {
      if (shelf.hasAttribute('data-live')) shelf.dispatchEvent(new CustomEvent('shelf:toggle-open'))
      else {
        const next = shelf.dataset.open !== 'true'
        shelf.dataset.open = String(next)
        syncInspectBtn(next)
      }
    })
    shelf.addEventListener('shelf:play', (e) => syncInspectBtn((e as CustomEvent<{ playing: boolean }>).detail.playing))
    spread?.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>('[data-q-prev],[data-q-next]')
      if (btn) stepQuote(btn.hasAttribute('data-q-prev') ? -1 : 1)
    })
    for (let i = 0; i < cards.length; i++) cards[i]?.addEventListener('click', () => setActive(i))
    for (const b of artists) b.addEventListener('click', () => setActive(Number(b.dataset.artistJump || 0)))
    shelf.addEventListener('shelf:set', (e) => setActive((e as CustomEvent<number>).detail, false))
    shelf.querySelector('[data-carousel-stage]')?.addEventListener('keydown', (e) => {
      const k = (e as KeyboardEvent).key
      if (k === 'ArrowLeft' || k === 'ArrowUp') {
        e.preventDefault()
        setActive(cur() - 1)
      } else if (k === 'ArrowRight' || k === 'ArrowDown') {
        e.preventDefault()
        setActive(cur() + 1)
      } else if (k === 'Enter' || k === ' ') {
        e.preventDefault()
        inspectBtn?.click()
      } else if (k === 'Escape' && shelf.dataset.open === 'true') {
        e.preventDefault()
        inspectBtn?.click()
      }
    })
  }
}
