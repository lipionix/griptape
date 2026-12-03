/** DOM measurements the field needs: quiet zones and the [data-mask] text mask (document space). */
import { must, type Rect } from './core'

const maskCanvas = document.createElement('canvas')
const maskContext = (w: number, h: number) => {
  if (maskCanvas.width !== w) maskCanvas.width = w
  if (maskCanvas.height !== h) maskCanvas.height = h
  return must(maskCanvas.getContext('2d', { willReadFrequently: true }), 'mask 2d context')
}

/** data-quiet (text) caps the field at phos-0; data-quiet="display" (big Handjet type) at phos-1. */
export function readQuiet(): Rect[] {
  const sy = scrollY
  return [...document.querySelectorAll<HTMLElement>('[data-quiet]')].map((el) => {
    const r = el.getBoundingClientRect()
    return { x0: r.left, y0: r.top + sy, x1: r.right, y1: r.bottom + sy, cap: el.dataset.quiet === 'display' ? 2 : 1 }
  })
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

export function fillQuiet(
  rects: Rect[],
  sy: number,
  w: number,
  h: number,
  bend: number,
  cell: number,
  rectBuf: Float32Array,
  capBuf: Float32Array,
) {
  let n = 0
  for (const r of rects) {
    if (n >= capBuf.length) break
    if (r.y1 - sy < 0 || r.y0 - sy > h) continue
    const b = bendRect(r, sy, w, h, bend)
    capBuf[n] = r.cap
    rectBuf.set([b.x0 / cell, b.y0 / cell, b.x1 / cell, b.y1 / cell], n++ * 4)
  }
  return n
}

/** Rasterise [data-mask] text with its real font into a cell-resolution mask. data = null when there is no mask. */
export function rasterMask(cell: number, gw: number): { h: number; data: Uint8Array | null } {
  const els = [...document.querySelectorAll<HTMLElement>('[data-mask]')]
  if (!els.length) return { h: 0, data: null }
  const sy = scrollY
  const bottom = Math.max(...els.map((e) => e.getBoundingClientRect().bottom + sy))
  const h = Math.ceil(bottom / cell) + 2
  const g = maskContext(gw, h)
  g.clearRect(0, 0, gw, h)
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

/** Rasterise actual text glyphs plus a 1px contour into a screen-space mask. */
export function rasterGlyphMask(w: number, h: number): Uint8Array {
  const els = [...document.querySelectorAll<HTMLElement>('[data-quiet-glyph]')]
  const g = maskContext(w, h)
  g.clearRect(0, 0, w, h)
  g.fillStyle = '#fff'
  g.strokeStyle = '#fff'
  g.lineWidth = 2
  g.textBaseline = 'alphabetic'
  const range = document.createRange()
  for (const el of els) {
    const bounds = el.getBoundingClientRect()
    if (bounds.bottom < 0 || bounds.top > h) continue
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
    while (walker.nextNode()) {
      const node = walker.currentNode as Text
      const cs = getComputedStyle(node.parentElement ?? el)
      g.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
      let offset = 0
      for (const char of node.data) {
        range.setStart(node, offset)
        range.setEnd(node, offset + char.length)
        offset += char.length
        if (!char.trim()) continue
        const rect = range.getBoundingClientRect()
        const glyph =
          cs.textTransform === 'uppercase' ? char.toLocaleUpperCase(el.lang || document.documentElement.lang) : char
        const m = g.measureText(glyph)
        const glyphH = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent
        if (!rect.width || !rect.height || !glyphH) continue
        const x = rect.left + (rect.width - m.width) / 2
        const y = rect.top + (rect.height - glyphH) / 2 + m.actualBoundingBoxAscent
        g.strokeText(glyph, x, y)
        g.fillText(glyph, x, y)
      }
    }
  }
  const rgba = g.getImageData(0, 0, w, h).data
  const data = new Uint8Array(w * h)
  for (let y = 0; y < h; y++) {
    const src = y * w * 4 + 3
    const dst = (h - y - 1) * w
    for (let x = 0; x < w; x++) data[dst + x] = rgba[src + x * 4] ?? 0
  }
  return data
}
