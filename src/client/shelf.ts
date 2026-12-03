// Media shelf DOM controller: active index, pip/card/button clicks, keyboard arrows, pixel:etch on swap.
export function initShelves() {
  for (const shelf of document.querySelectorAll<HTMLElement>('.shelf')) {
    const infos = [...shelf.querySelectorAll<HTMLElement>('[data-info]')]
    const pips = [...shelf.querySelectorAll<HTMLButtonElement>('[data-pip]')]
    const cards = [...shelf.querySelectorAll<HTMLButtonElement>('[data-select]')]
    const count = infos.length
    const setActive = (next: number) => {
      const idx = ((next % count) + count) % count
      shelf.dataset.active = String(idx)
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
      shelf.dispatchEvent(new CustomEvent('shelf:change', { detail: idx }))
    }
    const cur = () => Number(shelf.dataset.active || 0)
    shelf.querySelector('[data-prev]')?.addEventListener('click', () => setActive(cur() - 1))
    shelf.querySelector('[data-next]')?.addEventListener('click', () => setActive(cur() + 1))
    pips.forEach((b, i) => {
      b.addEventListener('click', () => setActive(i))
    })
    cards.forEach((b, i) => {
      b.addEventListener('click', () => setActive(i))
    })
    shelf.addEventListener('shelf:set', (e) => setActive((e as CustomEvent<number>).detail))
    shelf.querySelector('[data-carousel-stage]')?.addEventListener('keydown', (e) => {
      const k = (e as KeyboardEvent).key
      if (k === 'ArrowLeft') setActive(cur() - 1)
      else if (k === 'ArrowRight') setActive(cur() + 1)
    })
  }
}
