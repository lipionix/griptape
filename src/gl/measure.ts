/** DOM measurements the field needs: quiet zones and the [data-mask] text mask (document space). */
import { must, type Rect } from './core'

/** data-quiet (text) caps the field at phos-0; data-quiet="display" (big Handjet type) at phos-1. */
export function readQuiet(): Rect[] {
  const sy = scrollY
  return [...document.querySelectorAll<HTMLElement>('[data-quiet]')].map((el) => {
    const r = el.getBoundingClientRect()
    return { x0: r.left, y0: r.top + sy, x1: r.right, y1: r.bottom + sy, cap: el.dataset.quiet === 'display' ? 2 : 1 }
  })
}

/** Rasterise [data-mask] text with its real font into a cell-resolution mask. data = null when there is no mask. */
export function rasterMask(cell: number, gw: number): { h: number; data: Uint8Array | null } {
  const els = [...document.querySelectorAll<HTMLElement>('[data-mask]')]
  if (!els.length) return { h: 0, data: null }
  const sy = scrollY
  const bottom = Math.max(...els.map((e) => e.getBoundingClientRect().bottom + sy))
  const h = Math.ceil(bottom / cell) + 2
  const c = document.createElement('canvas')
  c.width = gw
  c.height = h
  const g = must(c.getContext('2d', { willReadFrequently: true }), 'mask 2d context')
  g.fillStyle = '#fff'
  g.textBaseline = 'alphabetic'
  for (const el of els) {
    const cs = getComputedStyle(el)
    const range = document.createRange()
    range.selectNodeContents(el)
    const r = range.getBoundingClientRect()
    g.font = `${cs.fontWeight} ${parseFloat(cs.fontSize) / cell}px ${cs.fontFamily}`
    const m = g.measureText(el.textContent ?? '')
    // centre the glyph box vertically in the line box
    const lineTop = (r.top + sy) / cell
    const glyphH = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent
    g.fillText(
      el.textContent ?? '',
      r.left / cell,
      lineTop + (r.height / cell - glyphH) / 2 + m.actualBoundingBoxAscent,
    )
  }
  const img = g.getImageData(0, 0, gw, h).data
  const data = new Uint8Array(gw * h)
  for (let i = 0; i < data.length; i++) data[i] = (img[i * 4 + 3] ?? 0) > 110 ? 255 : 0
  return { h, data }
}
