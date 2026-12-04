/** High-contrast printed 3D book spreads: real sequential pages (Title | Q1 -> Q2 | Q3) with zero dither noise. */
import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter, SRGBColorSpace } from 'three'
import { makeCanvas } from './canvas'
import type { Fonts, Label } from './textures'

const W = 768
const H = 1024
const PAD = 54
const PAPER = '#ffffff'
const INK = '#000000'

type PageContent = { kind: 'title' } | { kind: 'quote'; text: string; src: string } | { kind: 'colophon' }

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
  // Crisp spine crease line on inner gutter edge
  g.fillStyle = INK
  g.fillRect(side === 'left' ? W - 4 : 0, 0, 4, H)
  // Top & bottom book margin rules
  g.fillRect(PAD, 66, W - PAD * 2, 3)
  g.fillRect(PAD, H - 96, W - PAD * 2, 3)
}

function drawPage(
  g: CanvasRenderingContext2D,
  side: 'left' | 'right',
  page: PageContent,
  l: Label,
  fonts: Fonts,
  pageNum: number,
  canTurn: boolean,
) {
  drawPaper(g, side)
  g.fillStyle = INK
  g.textBaseline = 'top'
  g.textAlign = 'left'
  const innerL = side === 'right' ? PAD + 10 : PAD
  const maxW = W - PAD * 2 - 14

  if (page.kind === 'title') {
    g.font = `700 54px ${fonts.mono}`
    let y = 148
    for (const ln of wrap(g, l.title, maxW)) {
      g.fillText(ln, innerL, y)
      y += 68
    }
    y += 28
    g.font = `600 36px ${fonts.mono}`
    const author = l.year ? `${l.sub} (${l.year})` : l.sub
    for (const ln of wrap(g, author, maxW)) {
      g.fillText(ln, innerL, y)
      y += 48
    }
    if (l.pagesLabel) {
      y += 32
      g.fillRect(innerL, y, 160, 4)
      y += 30
      g.font = `700 32px ${fonts.mono}`
      g.fillText(l.pagesLabel.toUpperCase(), innerL, y)
    }
  } else if (page.kind === 'colophon') {
    g.font = `700 40px ${fonts.mono}`
    g.textAlign = 'center'
    g.fillText('*  *  *', W / 2, H * 0.4)
    g.font = `700 34px ${fonts.mono}`
    g.fillText(l.title.slice(0, 26), W / 2, H * 0.49)
    g.font = `700 28px ${fonts.mono}`
    const sub = l.year ? `${l.sub} (${l.year})` : l.sub
    g.fillText(sub.slice(0, 30), W / 2, H * 0.55)
  } else {
    // Running header
    g.font = `700 24px ${fonts.mono}`
    g.fillText(l.title.slice(0, 28).toUpperCase(), innerL, 30, maxW)

    // Auto-fit bold quote typography so every quote is large, crisp, and never clipped
    const maxH = H - 240
    let size = 48
    let qLines: string[] = []
    let sLines: string[] = []
    while (size >= 30) {
      g.font = `700 ${size}px ${fonts.mono}`
      qLines = wrap(g, page.text, maxW)
      const srcSize = Math.max(26, Math.round(size * 0.72))
      g.font = `600 ${srcSize}px ${fonts.mono}`
      sLines = page.src ? wrap(g, `— ${page.src}`, maxW) : []
      const totalH = qLines.length * size * 1.36 + (sLines.length ? 34 + sLines.length * srcSize * 1.34 : 0)
      if (totalH <= maxH) break
      size -= 2
    }

    const srcSize = Math.max(26, Math.round(size * 0.72))
    const blockH = qLines.length * size * 1.36 + (sLines.length ? 34 + sLines.length * srcSize * 1.34 : 0)
    let y = Math.max(98, Math.round(86 + (H - 196 - blockH) * 0.46))

    g.font = `700 ${size}px ${fonts.mono}`
    for (const ln of qLines) {
      g.fillText(ln, innerL, y)
      y += Math.round(size * 1.36)
    }
    if (sLines.length) {
      y += 28
      g.font = `600 ${srcSize}px ${fonts.mono}`
      for (const ln of sLines) {
        g.fillText(ln, innerL, y)
        y += Math.round(srcSize * 1.34)
      }
    }
  }

  // Printed page folio & subtle turn arrow at bottom outer corner
  const num = String(pageNum).padStart(2, '0')
  g.font = `700 32px ${fonts.mono}`
  if (side === 'left') {
    g.textAlign = 'left'
    g.fillText(canTurn ? `‹  ${num}` : num, PAD, H - 76)
  } else {
    g.textAlign = 'right'
    g.fillText(canTurn ? `${num}  ›` : num, W - PAD, H - 76)
  }
}

export interface BookPages {
  leftTex: CanvasTexture
  rightTex: CanvasTexture
  spreadCount: number
  spreadIdx: number
  draw(idx: number): void
}

export function createBookPages(l: Label, fonts: Fonts): BookPages {
  const left = makeCanvas(W, H)
  const right = makeCanvas(W, H)
  const leftTex = makePageTex(left.c)
  const rightTex = makePageTex(right.c)

  const quotes = l.quotes?.length ? l.quotes : [[l.note || l.title, l.sub]]
  const pages: PageContent[] = [{ kind: 'title' }]
  for (const [text = '', src = ''] of quotes) pages.push({ kind: 'quote', text, src })
  if (pages.length % 2 === 1) pages.push({ kind: 'colophon' })
  const spreadCount = pages.length / 2

  const state: BookPages = {
    leftTex,
    rightTex,
    spreadCount,
    spreadIdx: 0,
    draw(rawIdx: number) {
      const idx = Math.max(0, Math.min(spreadCount - 1, rawIdx))
      state.spreadIdx = idx
      const pL = pages[idx * 2] ?? { kind: 'title' }
      const pR = pages[idx * 2 + 1] ?? { kind: 'colophon' }
      if (left.g) {
        drawPage(left.g, 'left', pL, l, fonts, idx * 2 + 1, idx > 0)
        leftTex.needsUpdate = true
      }
      if (right.g) {
        drawPage(right.g, 'right', pR, l, fonts, idx * 2 + 2, idx < spreadCount - 1)
        rightTex.needsUpdate = true
      }
    },
  }
  state.draw(0)
  return state
}
