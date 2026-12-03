/** DOM measurements the field needs: quiet zones and the [data-mask] text mask (document space). */
import { must, type Rect } from './core'

/** data-quiet (text) caps the field at phos-0; data-quiet="display" (big Handjet type) at phos-1. */
export function readQuiet(): Rect[] {
  const sy = scrollY
  const active = document.querySelector<HTMLElement>('section[data-active-ch="true"]')
  const nodes = active
    ? [
        ...document.querySelectorAll<HTMLElement>('header.hud [data-quiet], footer.site-foot [data-quiet]'),
        ...active.querySelectorAll<HTMLElement>('[data-quiet]'),
      ]
    : [...document.querySelectorAll<HTMLElement>('[data-quiet]')]
  const out: Rect[] = []
  for (const el of nodes) {
    const r = el.getBoundingClientRect()
    if (r.width <= 0 || r.height <= 0 || r.right <= 0 || r.left >= innerWidth) continue
    out.push({
      x0: r.left,
      y0: r.top + sy,
      x1: r.right,
      y1: r.bottom + sy,
      cap: el.dataset.quiet === 'display' ? 2 : 1,
    })
  }
  return out
}

/** Map a document-space quiet rect through the display bend, using a conservative bound. */
export function bendRect(r: Rect, sy: number, w: number, h: number, bend: number): Rect {
  let x0 = Infinity,
    y0 = Infinity,
    x1 = -Infinity,
    y1 = -Infinity
  for (let iy = 0; iy <= 2; iy++)
    for (let ix = 0; ix <= 2; ix++) {
      const x = r.x0 + ((r.x1 - r.x0) * ix) / 2
      const y = r.y0 - sy + ((r.y1 - r.y0) * iy) / 2
      const nx = (x / w) * 2 - 1
      const ny = (y / h) * 2 - 1
      const scale = (1 + bend * (nx * nx + ny * ny)) / (1 + bend)
      x0 = Math.min(x0, ((nx * scale + 1) * w) / 2)
      y0 = Math.min(y0, ((ny * scale + 1) * h) / 2)
      x1 = Math.max(x1, ((nx * scale + 1) * w) / 2)
      y1 = Math.max(y1, ((ny * scale + 1) * h) / 2)
    }
  return { x0, y0, x1, y1, cap: r.cap }
}

/** Rasterise visible [data-mask] text with its real font into a cell-resolution mask. */
export function rasterMask(cell: number, gw: number): { h: number; data: Uint8Array | null } {
  const els = [...document.querySelectorAll<HTMLElement>('[data-mask]')].filter((el) => {
    const r = el.getBoundingClientRect()
    return r.width > 0 && r.height > 0 && r.right > 0 && r.left < innerWidth
  })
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
