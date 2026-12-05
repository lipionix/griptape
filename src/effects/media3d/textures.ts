/** Procedural + real-cover Canvas2D textures for 3D shelf objects (dithered in post.ts). */
import { type CanvasTexture, RepeatWrapping } from 'three'
import { drawCoverFit, fitText, hashId, loadCover, makeCanvas, toTex } from './canvas'

export { hashId }

export interface Label {
  id: string
  title: string
  sub: string
  note?: string | undefined
  signal: boolean
  cover?: string | undefined
  pages?: number | undefined
  pagesLabel?: string | undefined
  year?: string | undefined
  quotes?: [string, string][] | undefined
}

export interface Fonts {
  mono: string
  display: string
}

let cachedGrooves: CanvasTexture | undefined
/** Shared radial bump/roughness map for vinyl grooves + track-gap bands (produces bowtie sheen). */
export function vinylGroovesTexture(): CanvasTexture {
  if (cachedGrooves) return cachedGrooves
  const size = 256
  const { c, g } = makeCanvas(size, size)
  if (g) {
    const half = size / 2
    g.fillStyle = '#555555'
    g.fillRect(0, 0, size, size)
    for (let r = half - 2; r > 36; r -= 1.6) {
      const norm = r / half
      const trackGap = Math.abs(norm - 0.82) < 0.018 || Math.abs(norm - 0.64) < 0.018 || Math.abs(norm - 0.48) < 0.018
      g.beginPath()
      g.arc(half, half, r, 0, Math.PI * 2)
      g.strokeStyle = trackGap ? '#181818' : r % 3.2 < 1.6 ? '#b8b8b8' : '#303030'
      g.lineWidth = trackGap ? 2.4 : 0.9
      g.stroke()
    }
  }
  cachedGrooves = toTex(c, false)
  return cachedGrooves
}

let cachedPages: CanvasTexture | undefined
/** Shared horizontal page-edge striations for book page blocks. */
export function pageEdgeTexture(): CanvasTexture {
  if (cachedPages) return cachedPages
  const { c, g } = makeCanvas(64, 256)
  if (g) {
    g.fillStyle = '#dcd7ca'
    g.fillRect(0, 0, 64, 256)
    for (let y = 0; y < 256; y += 3) {
      g.fillStyle = y % 9 === 0 ? '#8e8a80' : '#b7b2a6'
      g.fillRect(0, y, 64, 1)
    }
  }
  cachedPages = toTex(c, true)
  cachedPages.wrapS = RepeatWrapping
  cachedPages.wrapT = RepeatWrapping
  return cachedPages
}

/** Crisp VHS front sticker: poster thumbnail on left + wrapped Geist Mono title block on right. */
export function vhsLabelTexture(
  l: Label,
  fonts: Fonts,
  onLoad?: () => void,
  defer?: (load: () => void) => void,
): CanvasTexture {
  const { c, g } = makeCanvas(512, 160)
  const drawText = (x: number, w: number) => {
    if (!g) return
    const padX = 14
    const maxW = w - padX * 2
    g.fillStyle = l.signal ? '#ff2a10' : '#e6e2d6'
    g.fillRect(x, 0, w, 160)
    g.fillStyle = '#0b0b0a'
    g.fillRect(x, 0, w, 14)
    g.fillRect(x, 126, w, 5)
    g.textBaseline = 'top'
    g.textAlign = 'left'

    const titleFit = fitText(g, l.title.toUpperCase(), maxW, fonts.mono, 700, 40, 24, 2)
    const subFit = l.sub ? fitText(g, l.sub, maxW, fonts.mono, 700, 24, 18, 2) : { size: 0, lines: [] }
    const titleLH = Math.round(titleFit.size * 1.08)
    const subLH = Math.round(subFit.size * 1.15)
    const gap = subFit.lines.length ? 8 : 0
    const blockH = titleFit.lines.length * titleLH + gap + subFit.lines.length * subLH
    let y = 14 + Math.max(4, Math.round((112 - blockH) * 0.48))

    g.font = `700 ${titleFit.size}px ${fonts.mono}`
    for (const ln of titleFit.lines) {
      g.fillText(ln, x + padX, y)
      y += titleLH
    }
    if (subFit.lines.length) {
      y += gap
      g.font = `700 ${subFit.size}px ${fonts.mono}`
      for (const ln of subFit.lines) {
        g.fillText(ln, x + padX, y)
        y += subLH
      }
    }

    const code = (hashId(l.id) % 900) + 100
    const foot = l.year ? `VHS // ${code} · ${l.year}` : `VHS // ${code}`
    g.font = `700 18px ${fonts.mono}`
    g.fillText(foot, x + padX, 136)
  }
  drawText(0, 512)
  const t = toTex(c)
  loadCover(
    l.cover,
    t,
    (img) => {
      if (!g) return
      drawCoverFit(g, img, 0, 0, 204, 160, 0.2)
      g.fillStyle = '#0b0b0a'
      g.fillRect(200, 0, 6, 160)
      drawText(206, 306)
    },
    onLoad,
    defer,
  )
  return t
}

/** Album sleeve front: procedural fallback immediately, replaced by real album art on load. */
export function vinylSleeveTexture(
  l: Label,
  fonts: Fonts,
  onLoad?: () => void,
  defer?: (load: () => void) => void,
): CanvasTexture {
  const { c, g } = makeCanvas(512, 512)
  const h = hashId(l.id)
  const variant = h % 5
  if (g) {
    g.fillStyle = '#383632'
    g.fillRect(0, 0, 512, 512)
    g.strokeStyle = '#d8d3c6'
    g.fillStyle = '#d8d3c6'
    g.lineWidth = 5
    g.strokeRect(18, 18, 476, 476)
    if (variant === 0) for (let i = 0; i < 6; i++) g.fillRect(36, 220 + i * 38, 440 - i * 48, 18)
    else if (variant === 1) {
      for (let r = 130; r >= 26; r -= 26) {
        g.beginPath()
        g.arc(330, 340, r, 0, Math.PI * 2)
        g.stroke()
      }
      g.fillRect(36, 220, 120, 240)
    } else if (variant === 2) {
      for (let x = 36; x <= 460; x += 48) {
        g.beginPath()
        g.moveTo(x, 220)
        g.lineTo(x, 476)
        g.stroke()
      }
      g.fillRect(36, 330, 440, 36)
    } else if (variant === 3) {
      g.fillRect(36, 230, 200, 230)
      g.strokeRect(260, 230, 216, 230)
      g.fillRect(310, 290, 116, 110)
    } else for (let i = 0; i < 5; i++) g.strokeRect(36 + i * 24, 226 + i * 20, 440 - i * 48, 236 - i * 40)
    g.fillStyle = l.signal ? '#ff2a10' : '#e6e2d6'
    g.fillRect(18, 18, 476, 174)
    g.fillStyle = '#0b0b0a'
    g.font = `700 42px ${fonts.mono}`
    g.textBaseline = 'top'
    g.fillText(l.title.slice(0, 18).toUpperCase(), 34, 38, 444)
    g.font = `500 28px ${fonts.mono}`
    g.fillText(l.sub.slice(0, 28), 34, 100, 444)
    g.fillRect(34, 148, 444, 4)
  }
  const t = toTex(c)
  loadCover(
    l.cover,
    t,
    (img) => {
      if (!g) return
      drawCoverFit(g, img, 0, 0, 512, 512, 0.5)
      g.strokeStyle = '#0b0b0a'
      g.lineWidth = 10
      g.strokeRect(5, 5, 502, 502)
    },
    onLoad,
    defer,
  )
  return t
}

/** Circular vinyl spindle label with dark center hole. */
export function vinylCenterTexture(l: Label, fonts: Fonts): CanvasTexture {
  const { c, g } = makeCanvas(256, 256)
  if (g) {
    g.fillStyle = l.signal ? '#ff2a10' : '#dfdacf'
    g.fillRect(0, 0, 256, 256)
    g.strokeStyle = '#0b0b0a'
    g.lineWidth = 6
    g.beginPath()
    g.arc(128, 128, 108, 0, Math.PI * 2)
    g.stroke()
    g.fillStyle = '#0b0b0a'
    g.fillRect(30, 72, 196, 8)
    g.font = `700 22px ${fonts.mono}`
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText(l.title.slice(0, 12).toUpperCase(), 128, 178, 176)
    g.beginPath()
    g.arc(128, 128, 18, 0, Math.PI * 2)
    g.fill()
  }
  return toTex(c)
}

/** Vertical rotated spine typography + archival headcap bands. */
export function bookSpineTexture(l: Label, fonts: Fonts, bgHex: string): CanvasTexture {
  const { c, g } = makeCanvas(128, 512)
  if (g) {
    g.fillStyle = bgHex
    g.fillRect(0, 0, 128, 512)
    g.fillStyle = l.signal ? '#ff2a10' : '#e6e2d6'
    g.fillRect(0, 26, 128, 18)
    g.fillRect(0, 468, 128, 18)
    g.save()
    g.translate(64, 256)
    g.rotate(-Math.PI / 2)
    g.fillStyle = '#e6e2d6'
    g.font = `700 32px ${fonts.mono}`
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText(l.title.slice(0, 20).toUpperCase(), 0, -14, 380)
    g.fillStyle = '#a8a49a'
    g.font = `500 22px ${fonts.mono}`
    g.fillText(l.sub.slice(0, 24), 0, 24, 380)
    g.restore()
  }
  return toTex(c)
}

/** Archival book front cover (real edition cover when available, typographic fallback otherwise). */
export function bookCoverTexture(
  l: Label,
  fonts: Fonts,
  bgHex: string,
  onLoad?: () => void,
  defer?: (load: () => void) => void,
): CanvasTexture {
  const { c, g } = makeCanvas(384, 512)
  if (g) {
    g.fillStyle = bgHex
    g.fillRect(0, 0, 384, 512)
    g.strokeStyle = '#a8a49a'
    g.lineWidth = 4
    g.strokeRect(22, 22, 340, 468)
    g.fillStyle = l.signal ? '#ff2a10' : '#e6e2d6'
    g.fillRect(42, 68, 300, 148)
    g.fillStyle = '#0b0b0a'
    g.font = `700 36px ${fonts.mono}`
    g.textBaseline = 'top'
    g.fillText(l.title.slice(0, 16).toUpperCase(), 58, 90, 268)
    g.font = `500 24px ${fonts.mono}`
    g.fillText(l.sub.slice(0, 22), 58, 152, 268)
    g.fillStyle = '#a8a49a'
    g.fillRect(42, 430, 300, 4)
  }
  const t = toTex(c)
  loadCover(
    l.cover,
    t,
    (img) => {
      if (!g) return
      drawCoverFit(g, img, 0, 0, 384, 512, 0.5)
      g.strokeStyle = '#0b0b0a'
      g.lineWidth = 8
      g.strokeRect(4, 4, 376, 504)
    },
    onLoad,
    defer,
  )
  return t
}
