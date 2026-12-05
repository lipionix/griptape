/** DOM measurements the field needs: quiet zones and the [data-mask] text mask (document space). */
import { layoutRect } from '../lib/rect'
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
    const r = layoutRect(el)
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

/** Map a document-space quiet rect through the display bend directly into a Float32Array (zero alloc). */
export function bendRectInto(
  r: Rect,
  sy: number,
  w: number,
  h: number,
  bend: number,
  out: Float32Array,
  off: number,
  invCell: number,
): void {
  if (bend === 0) {
    out[off] = r.x0 * invCell
    out[off + 1] = (r.y0 - sy) * invCell
    out[off + 2] = r.x1 * invCell
    out[off + 3] = (r.y1 - sy) * invCell
    return
  }
  let x0 = Infinity,
    y0 = Infinity,
    x1 = -Infinity,
    y1 = -Infinity
  const invB = 1 / (1 + bend)
  const dx = (r.x1 - r.x0) * 0.5
  const dy = (r.y1 - r.y0) * 0.5
  const ry0 = r.y0 - sy
  const invW = 2 / w
  const invH = 2 / h
  const hw = w * 0.5
  const hh = h * 0.5
  for (let iy = 0; iy <= 2; iy++) {
    const ny = (ry0 + dy * iy) * invH - 1
    const ny2 = ny * ny
    for (let ix = 0; ix <= 2; ix++) {
      const nx = (r.x0 + dx * ix) * invW - 1
      const scale = (1 + bend * (nx * nx + ny2)) * invB
      const bx = (nx * scale + 1) * hw
      const by = (ny * scale + 1) * hh
      if (bx < x0) x0 = bx
      if (bx > x1) x1 = bx
      if (by < y0) y0 = by
      if (by > y1) y1 = by
    }
  }
  out[off] = x0 * invCell
  out[off + 1] = y0 * invCell
  out[off + 2] = x1 * invCell
  out[off + 3] = y1 * invCell
}

/** Rasterise visible [data-mask] text in the active channel with its real font into a cell-resolution mask. */
export function rasterMask(cell: number, gw: number): { h: number; data: Uint8Array | null } {
  const active = document.querySelector<HTMLElement>('section[data-active-ch="true"]')
  const scope = active ?? document
  const items = [...scope.querySelectorAll<HTMLElement>('[data-mask]')]
    .map((el) => ({ el, r: layoutRect(el) }))
    .filter(({ r }) => r.width > 0 && r.height > 0 && r.right > 0 && r.left < innerWidth)
  if (!items.length) return { h: 0, data: null }
  const sy = scrollY
  const bottom = Math.max(...items.map(({ r }) => r.bottom + sy))
  const h = Math.ceil(bottom / cell) + 2
  const c = document.createElement('canvas')
  c.width = gw
  c.height = h
  const g = must(c.getContext('2d', { willReadFrequently: true }), 'mask 2d context')
  g.fillStyle = '#fff'
  g.textBaseline = 'alphabetic'
  for (const { el, r } of items) {
    const cs = getComputedStyle(el)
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
