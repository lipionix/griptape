// Media shelf DOM controller: active index, pip/card/button clicks, inspect/play toggle, keyboard nav, pixel:etch.
export function initShelves() {
  for (const shelf of document.querySelectorAll<HTMLElement>('.shelf')) {
    const infos = [...shelf.querySelectorAll<HTMLElement>('[data-info]')]
    const pips = [...shelf.querySelectorAll<HTMLButtonElement>('[data-pip]')]
    const cards = [...shelf.querySelectorAll<HTMLButtonElement>('[data-select]')]
    const inspectBtn = shelf.querySelector<HTMLButtonElement>('[data-inspect]')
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
      if (emitSound && idx !== prev) {
        const dir: -1 | 1 = next < prev ? -1 : 1
        dispatchEvent(new CustomEvent('tv:shelf', { detail: { kind, action: 'step', dir } }))
      }
      infos.forEach((el, i) => {
        el.hidden = i !== idx
        if (i === idx) {
          el.removeAttribute('data-enter')
          void el.offsetWidth
          el.setAttribute('data-enter', '')
          const titleEl = el.querySelector<HTMLElement>('.pt')
          if (titleEl) dispatchEvent(new CustomEvent('pixel:etch', { detail: titleEl }))
        }
      })
      pips.forEach((b, i) => {
        if (i === idx) b.setAttribute('aria-current', 'true')
        else b.removeAttribute('aria-current')
      })
      cards.forEach((b, i) => {
        b.setAttribute('aria-pressed', String(i === idx))
      })
      const id = shelf.querySelector<HTMLElement>(`li[data-idx="${idx}"]`)?.dataset.item ?? ''
      shelf.dispatchEvent(new CustomEvent('shelf:change', { detail: idx }))
      shelf.dispatchEvent(new CustomEvent('shelf:select', { bubbles: true, detail: { kind, index: idx, id } }))
    }
    const cur = () => Number(shelf.dataset.active || 0)
    shelf.querySelector('[data-prev]')?.addEventListener('click', () => setActive(cur() - 1))
    shelf.querySelector('[data-next]')?.addEventListener('click', () => setActive(cur() + 1))
    inspectBtn?.addEventListener('click', () => {
      shelf.dispatchEvent(new CustomEvent('shelf:toggle-open'))
    })
    shelf.addEventListener('shelf:play', (e) => {
      const { playing } = (e as CustomEvent<{ playing: boolean }>).detail
      syncInspectBtn(playing)
    })
    pips.forEach((b, i) => {
      b.addEventListener('click', () => setActive(i))
    })
    cards.forEach((b, i) => {
      b.addEventListener('click', () => setActive(i))
    })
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
        shelf.dispatchEvent(new CustomEvent('shelf:toggle-open'))
      }
    })
  }
}
