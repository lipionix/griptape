/** High-contrast printed 3D book spreads: real sequential pages (Title | Q1 -> Q2 | Q3) with zero dither noise. */
import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter, SRGBColorSpace } from 'three'
import { makeCanvas } from './canvas'
import type { Fonts, Label } from './textures'

const W = 1024
const H = 1360
const PAD = 72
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
  g.fillRect(side === 'left' ? W - 5 : 0, 0, 5, H)
  // Top & bottom book margin rules
  g.fillRect(PAD, 88, W - PAD * 2, 6)
  g.fillRect(PAD, H - 124, W - PAD * 2, 6)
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
  const innerL = side === 'right' ? PAD + 14 : PAD
  const maxW = W - PAD * 2 - 18

  if (page.kind === 'title') {
    g.font = `700 78px ${fonts.mono}`
    let y = 192
    for (const ln of wrap(g, l.title, maxW)) {
      g.fillText(ln, innerL, y)
      y += 96
    }
    y += 36
    g.font = `700 54px ${fonts.mono}`
    const author = l.year ? `${l.sub} (${l.year})` : l.sub
    for (const ln of wrap(g, author, maxW)) {
      g.fillText(ln, innerL, y)
      y += 72
    }
    if (l.pagesLabel) {
      y += 42
      g.fillRect(innerL, y, 220, 6)
      y += 40
      g.font = `700 48px ${fonts.mono}`
      g.fillText(l.pagesLabel.toUpperCase(), innerL, y)
    }
  } else if (page.kind === 'colophon') {
    g.font = `700 58px ${fonts.mono}`
    g.textAlign = 'center'
    g.fillText('*  *  *', W / 2, H * 0.4)
    g.font = `700 52px ${fonts.mono}`
    g.fillText(l.title.slice(0, 26), W / 2, H * 0.49)
    g.font = `700 44px ${fonts.mono}`
    const sub = l.year ? `${l.sub} (${l.year})` : l.sub
    g.fillText(sub.slice(0, 30), W / 2, H * 0.55)
  } else {
    // Running header
    g.font = `700 40px ${fonts.mono}`
    g.fillText(l.title.slice(0, 24).toUpperCase(), innerL, 34, maxW)

    // Auto-fit crisp bold quote typography so every quote and attribution is dark, clean, and never clipped
    const maxH = H - 310
    let size = 68
    let qLines: string[] = []
    let sLines: string[] = []
    while (size >= 48) {
      g.font = `700 ${size}px ${fonts.mono}`
      qLines = wrap(g, page.text, maxW)
      const srcSize = Math.max(42, Math.round(size * 0.78))
      g.font = `700 ${srcSize}px ${fonts.mono}`
      sLines = page.src ? wrap(g, `— ${page.src}`, maxW) : []
      const totalH = qLines.length * size * 1.38 + (sLines.length ? 46 + sLines.length * srcSize * 1.36 : 0)
      if (totalH <= maxH) break
      size -= 2
    }

    const srcSize = Math.max(42, Math.round(size * 0.78))
    const blockH = qLines.length * size * 1.38 + (sLines.length ? 46 + sLines.length * srcSize * 1.36 : 0)
    let y = Math.max(130, Math.round(112 + (H - 252 - blockH) * 0.46))

    g.font = `700 ${size}px ${fonts.mono}`
    for (const ln of qLines) {
      g.fillText(ln, innerL, y)
      y += Math.round(size * 1.38)
    }
    if (sLines.length) {
      y += 38
      g.font = `700 ${srcSize}px ${fonts.mono}`
      for (const ln of sLines) {
        g.fillText(ln, innerL, y)
        y += Math.round(srcSize * 1.36)
      }
    }
  }

  // Printed page folio & turn arrow at bottom outer corner
  const num = String(pageNum).padStart(2, '0')
  g.font = `700 48px ${fonts.mono}`
  if (side === 'left') {
    g.textAlign = 'left'
    g.fillText(canTurn ? `‹  ${num}` : num, PAD, H - 98)
  } else {
    g.textAlign = 'right'
    g.fillText(canTurn ? `${num}  ›` : num, W - PAD, H - 98)
  }
}

export interface BookPages {
  leftTex: CanvasTexture
  rightTex: CanvasTexture
  turnFrontTex: CanvasTexture
  turnBackTex: CanvasTexture
  spreadCount: number
  spreadIdx: number
  draw(idx: number): void
  startFlip(dir: -1 | 1): void
  finishFlip(): void
}

function makePlaceholder() {
  const pair = makeCanvas(2, 2)
  if (pair.g) {
    pair.g.fillStyle = PAPER
    pair.g.fillRect(0, 0, 2, 2)
  }
  return { ...pair, tex: makePageTex(pair.c), allocated: false }
}

export function createBookPages(l: Label, fonts: Fonts): BookPages {
  // Start as 2x2 white paper placeholders (~16 B each) so mounting CH-07 allocates 0 MB of offscreen pages.
  // Resized lazily to W x H on the first draw() / startFlip() when the user actually opens or turns this book.
  const left = makePlaceholder()
  const right = makePlaceholder()
  const turnFront = makePlaceholder()
  const turnBack = makePlaceholder()

  const ensureSize = (slot: ReturnType<typeof makePlaceholder>) => {
    if (slot.allocated) return
    slot.allocated = true
    slot.c.width = W
    slot.c.height = H
    // WebGL2 texStorage2D is immutable: dispose the 2x2 GPU texture so Three.js allocates a fresh W x H texture
    slot.tex.dispose()
  }

  const quotes = l.quotes?.length ? l.quotes : [[l.note || l.title, l.sub]]
  const pages: PageContent[] = [{ kind: 'title' }]
  for (const [text = '', src = ''] of quotes) pages.push({ kind: 'quote', text, src })
  if (pages.length % 2 === 1) pages.push({ kind: 'colophon' })
  const spreadCount = pages.length / 2
  const canTurn = spreadCount > 1

  const paintSlot = (slot: ReturnType<typeof makePlaceholder>, side: 'left' | 'right', spreadIdx: number) => {
    ensureSize(slot)
    if (!slot.g) return
    const pIdx = spreadIdx * 2 + (side === 'right' ? 1 : 0)
    const content = pages[pIdx] ?? (side === 'left' ? { kind: 'title' } : { kind: 'colophon' })
    drawPage(slot.g, side, content, l, fonts, pIdx + 1, canTurn)
    slot.tex.needsUpdate = true
  }

  let pendingSide: 'left' | 'right' | null = null

  const state: BookPages = {
    leftTex: left.tex,
    rightTex: right.tex,
    turnFrontTex: turnFront.tex,
    turnBackTex: turnBack.tex,
    spreadCount,
    spreadIdx: 0,
    draw(rawIdx: number) {
      pendingSide = null
      const idx = ((rawIdx % spreadCount) + spreadCount) % spreadCount
      state.spreadIdx = idx
      paintSlot(left, 'left', idx)
      paintSlot(right, 'right', idx)
    },
    startFlip(dir: -1 | 1) {
      if (pendingSide) state.finishFlip()
      const prev = state.spreadIdx
      const next = (((prev + dir) % spreadCount) + spreadCount) % spreadCount
      state.spreadIdx = next
      if (dir > 0) {
        paintSlot(left, 'left', prev)
        paintSlot(right, 'right', next)
        paintSlot(turnFront, 'right', prev)
        paintSlot(turnBack, 'left', next)
        pendingSide = 'left'
      } else {
        paintSlot(right, 'right', prev)
        paintSlot(left, 'left', next)
        paintSlot(turnBack, 'left', prev)
        paintSlot(turnFront, 'right', next)
        pendingSide = 'right'
      }
    },
    finishFlip() {
      if (!pendingSide) return
      const side = pendingSide
      pendingSide = null
      paintSlot(side === 'left' ? left : right, side, state.spreadIdx)
    },
  }
  return state
}
