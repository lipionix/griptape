/** Lazy-loaded CRT Pong mini-game: pure DOM + shared ticker.ts + ResizeObserver (zero canvas, zero 60fps reflow). */
import { ticker } from '../lib/ticker'
import { createSecretDialog, readSecretCopy, type SecretCtx } from './secret-ui'

const WIN_SCORE = 3

export function openPongModal(ctx: SecretCtx): void {
  const copy = readSecretCopy()
  let stopTick: (() => void) | undefined
  let ro: ResizeObserver | undefined
  const keys = { up: false, down: false }

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp') keys.up = true
    if (e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') keys.down = true
  }
  const onKeyUp = (e: KeyboardEvent) => {
    if (e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp') keys.up = false
    if (e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') keys.down = false
  }

  const { card, open, close } = createSecretDialog('pong-dialog', copy.pongTitle, () => {
    stopTick?.()
    ro?.disconnect()
    removeEventListener('keydown', onKeyDown)
    removeEventListener('keyup', onKeyUp)
  })

  const head = document.createElement('div')
  head.className = 'sec-head'
  const title = document.createElement('span')
  title.className = 'sec-title'
  title.textContent = copy.pongTitle
  const scoreEl = document.createElement('span')
  scoreEl.className = 'sec-meta'
  const closeBtn = document.createElement('button')
  closeBtn.type = 'button'
  closeBtn.className = 'sec-btn inv'
  closeBtn.dataset.quietClick = '1'
  closeBtn.textContent = '[X]'
  closeBtn.ariaLabel = copy.close
  closeBtn.addEventListener('click', () => close())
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
  status.textContent = copy.pongHint
  const resetBtn = document.createElement('button')
  resetBtn.type = 'button'
  resetBtn.className = 'sec-btn inv'
  resetBtn.textContent = copy.pongRestart
  foot.append(status, resetBtn)

  card.append(head, court, foot)
  open()

  let cw = 320
  let ch = 200
  let padW = 8
  let padH = 56
  let ballS = 8
  let courtTop = 0
  const inset = 12

  const syncBounds = () => {
    cw = court.clientWidth || 320
    ch = court.clientHeight || 200
    padW = pPad.offsetWidth || 8
    padH = pPad.offsetHeight || 56
    ballS = ballEl.offsetWidth || 8
    courtTop = court.getBoundingClientRect().top
  }
  syncBounds()
  ro = new ResizeObserver(syncBounds)
  ro.observe(court)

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

  const paintScore = () => {
    scoreEl.textContent = `${copy.pongYou} ${pScore} / ${aScore} CRT`
  }

  const serve = (dir: 1 | -1) => {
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
    delete card.dataset.result
    delete court.dataset.result
    delete status.dataset.win
    delete status.dataset.lose
    ballEl.hidden = false
    status.textContent = copy.pongHint
    paintScore()
    serve(Math.random() < 0.5 ? 1 : -1)
    py = (ch - padH) / 2
    ay = (ch - padH) / 2
  }

  const moveToPointer = (clientY: number) => {
    py = Math.max(0, Math.min(ch - padH, clientY - courtTop - padH / 2))
  }

  court.addEventListener('pointerdown', (e) => {
    dragging = true
    courtTop = court.getBoundingClientRect().top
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

  const egg = (kind: 'ok' | 'warn' | 'konami') => dispatchEvent(new CustomEvent('tv:egg', { detail: { kind } }))
  const hitSfx = (action: 'bounce' | 'bonk', pan: number) =>
    dispatchEvent(new CustomEvent('tv:viking', { detail: { action, pan } }))

  stopTick = ticker.add(
    (_t, rawDt) => {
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
          hitSfx('bonk', (bx / cw - 0.5) * 0.4)
        } else if (by + ballS >= ch) {
          by = ch - ballS
          vy = -Math.abs(vy)
          hitSfx('bonk', (bx / cw - 0.5) * 0.4)
        }

        const pRight = inset + padW
        if (vx < 0 && bx <= pRight && bx + ballS >= inset && by + ballS >= py && by <= py + padH) {
          bx = pRight
          const offset = (by + ballS / 2 - (py + padH / 2)) / (padH / 2)
          vx = Math.min(cw * 1.05, Math.abs(vx) * 1.06)
          vy = offset * Math.abs(vx) * 0.75
          hitSfx('bounce', -0.22)
        }

        const aLeft = cw - inset - padW
        if (vx > 0 && bx + ballS >= aLeft && bx <= cw - inset && by + ballS >= ay && by <= ay + padH) {
          bx = aLeft - ballS
          const offset = (by + ballS / 2 - (ay + padH / 2)) / (padH / 2)
          vx = -Math.min(cw * 1.05, Math.abs(vx) * 1.05)
          vy = offset * Math.abs(vx) * 0.7
          hitSfx('bounce', 0.22)
        }

        if (bx + ballS < 0) {
          aScore++
          paintScore()
          egg('warn')
          if (aScore >= WIN_SCORE) {
            over = true
            ballEl.hidden = true
            card.dataset.result = 'lose'
            court.dataset.result = 'lose'
            status.dataset.lose = '1'
            status.textContent = copy.pongLose
          } else serve(1)
        } else if (bx > cw) {
          pScore++
          paintScore()
          if (pScore >= WIN_SCORE) {
            over = true
            ballEl.hidden = true
            card.dataset.result = 'win'
            court.dataset.result = 'win'
            status.dataset.win = '1'
            status.textContent = copy.pongWin
            egg('konami')
            ctx.mark('pong', 'SIGNAL WON', copy.pongTitle, 'degauss')
          } else {
            egg('ok')
            serve(-1)
          }
        }
      }

      pPad.style.transform = `translate3d(${inset}px, ${Math.round(py)}px, 0)`
      aPad.style.transform = `translate3d(${Math.round(cw - inset - padW)}px, ${Math.round(ay)}px, 0)`
      ballEl.style.transform = `translate3d(${Math.round(bx)}px, ${Math.round(by)}px, 0)`
    },
    { fps: 60, priority: 4 },
  )
}
