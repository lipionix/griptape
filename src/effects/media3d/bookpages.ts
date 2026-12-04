/** High-contrast printed 3D book page textures (left frontispiece + right auto-fit quote page). */
import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter, SRGBColorSpace } from 'three'
import { makeCanvas } from './canvas'
import type { Fonts, Label } from './textures'

const W = 768
const H = 1024
const PAD = 68
const PAPER = '#f4f0e4'
const INK = '#050505'
const RULE = '#141412'

function wrap(g: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.split(/\s+/)
  const lines: string[] = []
  let line = ''
  for (const w of words) {
    const next = line ? `${line} ${w}` : w
    if (line && g.measureText(next).width > maxW) {
      lines.push(line)
      line = w
    } else line = next
  }
  if (line) lines.push(line)
  return lines
}

function makePageTex(c: HTMLCanvasElement): CanvasTexture {
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  t.minFilter = LinearMipmapLinearFilter
  t.magFilter = LinearFilter
  t.anisotropy = 4
  t.needsUpdate = true
  return t
}

function drawPaper(g: CanvasRenderingContext2D, side: 'left' | 'right') {
  g.fillStyle = PAPER
  g.fillRect(0, 0, W, H)
  // Subtle gutter crease along inner spine edge
  const gx = side === 'left' ? W - 26 : 0
  g.fillStyle = '#d4d0c4'
  g.fillRect(gx, 0, 26, H)
  g.fillStyle = '#b4b0a4'
  g.fillRect(side === 'left' ? W - 6 : 0, 0, 6, H)
  // Crisp archival page frame rules
  g.fillStyle = RULE
  g.fillRect(PAD, 66, W - PAD * 2, 3)
  g.fillRect(PAD, H - 96, W - PAD * 2, 3)
}

export interface BookPages {
  leftTex: CanvasTexture
  rightTex: CanvasTexture
  quoteCount: number
  quoteIdx: number
  draw(idx: number): void
}

export function createBookPages(l: Label, fonts: Fonts): BookPages {
  const left = makeCanvas(W, H)
  const right = makeCanvas(W, H)
  const leftTex = makePageTex(left.c)
  const rightTex = makePageTex(right.c)
  const quotes = l.quotes?.length ? l.quotes : [[l.note || l.title, l.sub]]
  const total = quotes.length
  const totalStr = String(total).padStart(2, '0')
  const state: BookPages = {
    leftTex,
    rightTex,
    quoteCount: total,
    quoteIdx: 0,
    draw(rawIdx: number) {
      const idx = ((rawIdx % total) + total) % total
      state.quoteIdx = idx
      const curStr = String(idx + 1).padStart(2, '0')
      const [qText = '', qSrc = ''] = quotes[idx] ?? []

      // Left page: frontispiece (title, author/year, page count, prev folio)
      const lg = left.g
      if (lg) {
        drawPaper(lg, 'left')
        lg.fillStyle = INK
        lg.textBaseline = 'top'
        lg.textAlign = 'left'
        lg.font = `700 48px ${fonts.mono}`
        const titleLines = wrap(lg, l.title, W - PAD * 2 - 20)
        let y = 136
        for (const ln of titleLines) {
          lg.fillText(ln, PAD, y)
          y += 62
        }
        y += 22
        lg.font = `600 32px ${fonts.mono}`
        const author = l.year ? `${l.sub} (${l.year})` : l.sub
        for (const ln of wrap(lg, author, W - PAD * 2 - 20)) {
          lg.fillText(ln, PAD, y)
          y += 44
        }
        if (l.pagesLabel) {
          y += 28
          lg.fillRect(PAD, y, 140, 4)
          y += 28
          lg.font = `600 28px ${fonts.mono}`
          lg.fillText(l.pagesLabel.toUpperCase(), PAD, y)
        }
        if (total > 1) {
          lg.font = `700 32px ${fonts.mono}`
          lg.fillText(`‹  ${curStr} / ${totalStr}`, PAD, H - 76)
        }
        leftTex.needsUpdate = true
      }

      // Right page: auto-fitted quote + attribution + next folio
      const rg = right.g
      if (rg) {
        drawPaper(rg, 'right')
        rg.fillStyle = INK
        rg.textBaseline = 'top'
        rg.textAlign = 'left'
        // Running header
        rg.font = `600 22px ${fonts.mono}`
        rg.fillText(l.title.slice(0, 30).toUpperCase(), PAD, 32, W - PAD * 2)

        // Auto-fit quote font size so every quote in en/kk/ru is large, crisp, and never clipped
        const maxW = W - PAD * 2 - 12
        const maxH = H - 270
        let size = 44
        let qLines: string[] = []
        let sLines: string[] = []
        while (size >= 26) {
          rg.font = `600 ${size}px ${fonts.mono}`
          qLines = wrap(rg, qText, maxW)
          const srcSize = Math.max(24, Math.round(size * 0.74))
          rg.font = `500 ${srcSize}px ${fonts.mono}`
          sLines = qSrc ? wrap(rg, `— ${qSrc}`, maxW) : []
          const totalH = qLines.length * size * 1.4 + (sLines.length ? 36 + sLines.length * srcSize * 1.38 : 0)
          if (totalH <= maxH) break
          size -= 2
        }

        const srcSize = Math.max(24, Math.round(size * 0.74))
        const blockH = qLines.length * size * 1.4 + (sLines.length ? 36 + sLines.length * srcSize * 1.38 : 0)
        let y = Math.max(106, Math.round(92 + (H - 210 - blockH) * 0.45))

        rg.font = `600 ${size}px ${fonts.mono}`
        for (const ln of qLines) {
          rg.fillText(ln, PAD + 12, y)
          y += Math.round(size * 1.4)
        }
        if (sLines.length) {
          y += 28
          rg.font = `500 ${srcSize}px ${fonts.mono}`
          for (const ln of sLines) {
            rg.fillText(ln, PAD + 12, y)
            y += Math.round(srcSize * 1.38)
          }
        }
        if (total > 1) {
          rg.font = `700 32px ${fonts.mono}`
          rg.textAlign = 'right'
          rg.fillText(`${curStr} / ${totalStr}  ›`, W - PAD, H - 76)
        }
        rightTex.needsUpdate = true
      }
    },
  }
  state.draw(0)
  return state
}
