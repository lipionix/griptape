/** Shared Canvas2D texture & cover-loading helpers for 3D shelf models. */
import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter, NearestFilter, SRGBColorSpace } from 'three'

/** Deterministic 32-bit hash for per-item geometric & graphic variation. */
export function hashId(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export function makeCanvas(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return { c, g: c.getContext('2d') }
}

export function toTex(c: HTMLCanvasElement, nearest = true) {
  const t = new CanvasTexture(c)
  if (nearest) t.magFilter = NearestFilter
  return t
}

export function toCrispTex(c: HTMLCanvasElement): CanvasTexture {
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  t.minFilter = LinearMipmapLinearFilter
  t.magFilter = LinearFilter
  t.anisotropy = 4
  t.needsUpdate = true
  return t
}

export function drawCoverFit(
  g: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  biasY = 0.5,
) {
  const ir = img.naturalWidth / Math.max(1, img.naturalHeight)
  const dr = dw / dh
  let sx = 0
  let sy = 0
  let sw = img.naturalWidth
  let sh = img.naturalHeight
  if (ir > dr) {
    sw = img.naturalHeight * dr
    sx = (img.naturalWidth - sw) * 0.5
  } else {
    sh = img.naturalWidth / dr
    sy = (img.naturalHeight - sh) * biasY
  }
  g.save()
  g.filter = 'grayscale(1) contrast(1.24) brightness(0.76)'
  g.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh)
  g.restore()
}

export function loadCover(
  url: string | undefined,
  tex: CanvasTexture,
  onDraw: (img: HTMLImageElement) => void,
  onLoad?: () => void,
) {
  if (!url) return
  const img = new Image()
  img.decoding = 'async'
  img.onload = () => {
    onDraw(img)
    tex.needsUpdate = true
    onLoad?.()
  }
  img.src = url
}

export function wrapWords(g: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean)
  if (!words.length) return []
  const lines: string[] = []
  let cur = ''
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w
    if (cur && g.measureText(next).width > maxW) {
      lines.push(cur)
      cur = w
    } else cur = next
  }
  if (cur) lines.push(cur)
  return lines
}

export function fitText(
  g: CanvasRenderingContext2D,
  text: string,
  maxW: number,
  font: string,
  weight: number,
  maxSize: number,
  minSize: number,
  maxLines: number,
): { size: number; lines: string[] } {
  const singleMin = Math.max(minSize, Math.round(maxSize * 0.72))
  for (let size = maxSize; size >= singleMin; size -= 2) {
    g.font = `${weight} ${size}px ${font}`
    if (g.measureText(text).width <= maxW) return { size, lines: [text] }
  }
  for (let size = maxSize - 4; size >= minSize; size -= 2) {
    g.font = `${weight} ${size}px ${font}`
    const lines = wrapWords(g, text, maxW)
    if (lines.length <= maxLines && lines.every((ln) => g.measureText(ln).width <= maxW)) {
      return { size, lines }
    }
  }
  g.font = `${weight} ${minSize}px ${font}`
  return { size: minSize, lines: wrapWords(g, text, maxW).slice(0, maxLines) }
}
