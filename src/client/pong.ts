/** Lazy-loaded CRT Pong mini-game: pure DOM + shared ticker.ts (zero canvas, zero own rAF). */
import { ticker } from '../lib/ticker'
import { createSecretDialog, type SecretCtx } from './secret-ui'

const WIN_SCORE = 3

export function openPongModal(ctx: SecretCtx): void {
  let stopTick: (() => void) | undefined
  const keys = { up: false, down: false }

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp') keys.up = true
    if (e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') keys.down = true
  }
  const onKeyUp = (e: KeyboardEvent) => {
    if (e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp') keys.up = false
    if (e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') keys.down = false
  }

  const { card, open, close } = createSecretDialog('pong-dialog', 'CRT Pong', () => {
    stopTick?.()
    removeEventListener('keydown', onKeyDown)
    removeEventListener('keyup', onKeyUp)
  })

  const head = document.createElement('div')
  head.className = 'sec-head'
  const title = document.createElement('span')
  title.className = 'sec-title'
  title.textContent = 'CH-00 // CRT PONG'
  const scoreEl = document.createElement('span')
  scoreEl.className = 'sec-meta'
  const closeBtn = document.createElement('button')
  closeBtn.type = 'button'
  closeBtn.className = 'sec-btn inv'
  closeBtn.textContent = '[X]'
  closeBtn.ariaLabel = 'Close'
  closeBtn.addEventListener('click', close)
  head.append(title, scoreEl, closeBtn)

  const court = document.createElement('div')
  court.className = 'pong-court'
  court.dataset.pongCourt = '1'
  const net = document.createElement('div')
  net.className = 'pong-net'
  const pPad = document.createElement('div')
  pPad.className = 'pong-pad'
  pPad.dataset.side = 'player'
  const aPad = document.createElement('div')
  aPad.className = 'pong-pad'
  aPad.dataset.side = 'ai'
  const ballEl = document.createElement('div')
  ballEl.className = 'pong-ball'
  court.append(net, pPad, aPad, ballEl)

  const foot = document.createElement('div')
  foot.className = 'sec-foot'
  const status = document.createElement('span')
  status.className = 'pong-status'
  status.textContent = 'DRAG COURT OR W/S - FIRST TO 3'
  const resetBtn = document.createElement('button')
  resetBtn.type = 'button'
  resetBtn.className = 'sec-btn inv'
  resetBtn.textContent = 'RESTART'
  foot.append(status, resetBtn)

  card.append(head, court, foot)
  open()

  let cw = court.clientWidth || 320
  let ch = court.clientHeight || 200
  let padW = pPad.offsetWidth || 8
  let padH = pPad.offsetHeight || 56
  let ballS = ballEl.offsetWidth || 8
  const inset = 12

  let py = (ch - padH) / 2
  let ay = (ch - padH) / 2
  let bx = cw / 2
  let by = ch / 2
  let vx = 200
  let vy = 120
  let pScore = 0
  let aScore = 0
  let over = false
  let dragging = false

  const syncBounds = () => {
    cw = court.clientWidth || 320
    ch = court.clientHeight || 200
    padW = pPad.offsetWidth || 8
    padH = pPad.offsetHeight || 56
    ballS = ballEl.offsetWidth || 8
  }

  const paintScore = () => {
    scoreEl.textContent = `YOU ${pScore} / ${aScore} CRT`
  }

  const serve = (dir: 1 | -1) => {
    syncBounds()
    bx = (cw - ballS) / 2
    by = (ch - ballS) / 2
    const speed = Math.max(190, cw * 0.56)
    const angle = (Math.random() - 0.5) * 0.7
    vx = Math.cos(angle) * speed * dir
    vy = Math.sin(angle) * speed
  }

  const restart = () => {
    pScore = 0
    aScore = 0
    over = false
    delete status.dataset.win
    status.textContent = 'DRAG COURT OR W/S - FIRST TO 3'
    paintScore()
    serve(Math.random() < 0.5 ? 1 : -1)
    py = (ch - padH) / 2
    ay = (ch - padH) / 2
  }

  const moveToPointer = (clientY: number) => {
    const r = court.getBoundingClientRect()
    py = Math.max(0, Math.min(ch - padH, clientY - r.top - padH / 2))
  }

  court.addEventListener('pointerdown', (e) => {
    dragging = true
    court.setPointerCapture(e.pointerId)
    moveToPointer(e.clientY)
  })
  court.addEventListener('pointermove', (e) => {
    if (dragging || e.pointerType === 'mouse') moveToPointer(e.clientY)
  })
  court.addEventListener('pointerup', (e) => {
    dragging = false
    if (court.hasPointerCapture(e.pointerId)) court.releasePointerCapture(e.pointerId)
  })
  court.addEventListener('pointercancel', () => {
    dragging = false
  })

  resetBtn.addEventListener('click', restart)
  addEventListener('keydown', onKeyDown)
  addEventListener('keyup', onKeyUp)
  restart()

  const ping = (kind: 'ok' | 'ping' | 'warn') => dispatchEvent(new CustomEvent('tv:egg', { detail: { kind } }))

  stopTick = ticker.add(
    (_t, rawDt) => {
      syncBounds()
      const dt = Math.min(rawDt, 0.04)
      const padSpeed = ch * 1.15
      if (keys.up) py -= padSpeed * dt
      if (keys.down) py += padSpeed * dt
      py = Math.max(0, Math.min(ch - padH, py))

      if (!over) {
        const aiTarget = by + ballS / 2 - padH / 2
        const aiSpeed = ch * 0.72
        const diff = aiTarget - ay
        ay += Math.sign(diff) * Math.min(Math.abs(diff), aiSpeed * dt)
        ay = Math.max(0, Math.min(ch - padH, ay))

        bx += vx * dt
        by += vy * dt

        if (by <= 0) {
          by = 0
          vy = Math.abs(vy)
        } else if (by + ballS >= ch) {
          by = ch - ballS
          vy = -Math.abs(vy)
        }

        // Player paddle (left)
        const pRight = inset + padW
        if (vx < 0 && bx <= pRight && bx + ballS >= inset && by + ballS >= py && by <= py + padH) {
          bx = pRight
          const offset = (by + ballS / 2 - (py + padH / 2)) / (padH / 2)
          vx = Math.min(cw * 1.05, Math.abs(vx) * 1.06)
          vy = offset * Math.abs(vx) * 0.75
          ping('ping')
        }

        // AI paddle (right)
        const aLeft = cw - inset - padW
        if (vx > 0 && bx + ballS >= aLeft && bx <= cw - inset && by + ballS >= ay && by <= ay + padH) {
          bx = aLeft - ballS
          const offset = (by + ballS / 2 - (ay + padH / 2)) / (padH / 2)
          vx = -Math.min(cw * 1.05, Math.abs(vx) * 1.05)
          vy = offset * Math.abs(vx) * 0.7
          ping('ping')
        }

        if (bx + ballS < 0) {
          aScore++
          paintScore()
          ping('warn')
          if (aScore >= WIN_SCORE) {
            over = true
            status.textContent = 'CRT WINS - PRESS RESTART'
          } else serve(1)
        } else if (bx > cw) {
          pScore++
          paintScore()
          ping('ok')
          if (pScore >= WIN_SCORE) {
            over = true
            status.dataset.win = '1'
            status.textContent = 'SIGNAL WON // NODE UNLOCKED'
            ctx.mark('pong', 'SIGNAL WON', 'crt pong // 3 points', 'degauss')
          } else serve(-1)
        }
      }

      pPad.style.transform = `translate3d(${inset}px, ${Math.round(py)}px, 0)`
      aPad.style.transform = `translate3d(${Math.round(cw - inset - padW)}px, ${Math.round(ay)}px, 0)`
      ballEl.style.transform = `translate3d(${Math.round(bx)}px, ${Math.round(by)}px, 0)`
    },
    { fps: 60, priority: 4 },
  )
}
