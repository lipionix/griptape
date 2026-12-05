/** Viewport-relative layout box, immune to CSS transforms (ch-tune, ch-rise, recoil, glitch). */
export interface LayoutRect {
  left: number
  top: number
  right: number
  bottom: number
  width: number
  height: number
}

const EMPTY: LayoutRect = { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 }

/** Measure an element's resting viewport rect via offsetParent + scroll offsets (never includes CSS transform). */
export function layoutRect(el: HTMLElement): LayoutRect {
  const width = el.offsetWidth
  const height = el.offsetHeight
  if (width <= 0 || height <= 0) return EMPTY

  let left = 0
  let top = 0
  let cur: HTMLElement | null = el
  let fixed = false
  while (cur) {
    left += cur.offsetLeft
    top += cur.offsetTop
    const parent = cur.offsetParent as HTMLElement | null
    if (parent) {
      let anc: HTMLElement | null = cur.parentElement
      while (anc && anc !== parent) {
        left -= anc.scrollLeft
        top -= anc.scrollTop
        anc = anc.parentElement
      }
      left += parent.clientLeft - parent.scrollLeft
      top += parent.clientTop - parent.scrollTop
    } else if (cur !== document.body && cur !== document.documentElement) {
      // offsetParent === null on a non-root element means position: fixed (already viewport-relative)
      fixed = true
    }
    cur = parent
  }

  if (!fixed) {
    left -= scrollX
    top -= scrollY
  }
  return { left, top, right: left + width, bottom: top + height, width, height }
}
