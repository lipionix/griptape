/** Lazy-loaded Cyberpunk 2077 Breach Protocol 4x4 hex matrix mini-game (D-60). */

import type { BreachCopy } from '../i18n/locales'

const HEX = ['1C', '55', 'BD', 'E9', '7A'] as const
const N = 4

let activeClose: (() => void) | null = null

export function openBreach(onSuccess: (copy: BreachCopy) => void): void {
  if (activeClose) {
    activeClose()
    return
  }

  const copy = document.querySelector<HTMLElement>('[data-sig-meter]')?.dataset.breachCopy?.split('|')
  if (!copy) throw new Error('Missing game copy')
  const [titleText, closeText, daemonText, bufferText, rowText, columnText, retryText, uploadedText, lockoutText] =
    copy as BreachCopy
  const emit = (kind: string, param: number) => dispatchEvent(new CustomEvent('tv:cyber', { detail: { kind, param } }))
  const pickHex = () => HEX[Math.floor(Math.random() * HEX.length)] ?? '1C'

  const dialog = document.createElement('dialog')
  dialog.className = 'breach-wrap'
  dialog.ariaLabel = titleText

  const box = document.createElement('div')
  box.className = 'breach brackets'
  const head = document.createElement('div')
  head.className = 'b-head'
  const title = document.createElement('span')
  title.textContent = titleText
  const closeBtn = document.createElement('button')
  closeBtn.className = 'b-btn'
  closeBtn.textContent = '[X]'
  closeBtn.ariaLabel = closeText
  head.append(title, closeBtn)

  const seqEl = document.createElement('div')
  seqEl.className = 'b-row'
  const bufEl = document.createElement('div')
  bufEl.className = 'b-row'
  const gridEl = document.createElement('div')
  gridEl.className = 'b-grid'
  const foot = document.createElement('div')
  foot.className = 'b-foot'
  const statusEl = document.createElement('output')
  const retryBtn = document.createElement('button')
  retryBtn.className = 'b-btn'
  retryBtn.textContent = retryText
  foot.append(statusEl, retryBtn)

  box.append(head, seqEl, bufEl, gridEl, foot)
  dialog.append(box)

  let grid: string[][] = []
  let target: string[] = []
  let buf: string[] = []
  let used = new Set<string>()
  let axis: 'row' | 'col' = 'row'
  let line = 0
  let done = false
  let closeTimer: number | undefined
  let collapseTimer: number | undefined

  const close = () => {
    clearTimeout(closeTimer)
    clearTimeout(collapseTimer)
    const osd = dialog.querySelector<HTMLElement>('[data-osd]')
    if (osd) document.body.append(osd)
    dialog.close()
    dialog.remove()
    activeClose = null
  }
  activeClose = close

  closeBtn.addEventListener('click', close)
  let backdropPointer: number | undefined
  dialog.addEventListener('cancel', (e) => {
    e.preventDefault()
    close()
  })
  dialog.addEventListener('pointerdown', (e) => {
    backdropPointer = e.target === dialog ? e.pointerId : undefined
  })
  dialog.addEventListener('pointerup', (e) => {
    if (backdropPointer === e.pointerId && e.target === dialog) close()
  })

  const render = () => {
    seqEl.textContent = `${daemonText}  ${target.join(' ')}`
    bufEl.textContent = `${bufferText}  ${Array.from({ length: 4 }, (_, i) => buf[i] ?? '__').join(' ')}`
    gridEl.textContent = ''
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const b = document.createElement('button')
        b.className = 'b-cell'
        b.textContent = grid[r]?.[c] ?? '1C'
        const key = `${r},${c}`
        const isUsed = used.has(key)
        const isActive = !done && !isUsed && (axis === 'row' ? r === line : c === line)
        b.disabled = !isActive
        if (isActive) b.dataset.active = '1'
        if (isUsed) b.dataset.used = '1'
        b.addEventListener('click', () => choose(r, c))
        gridEl.append(b)
      }
    }
    if (!done) statusEl.textContent = `${axis === 'row' ? rowText : columnText} 0${line + 1}`
    const next = gridEl.querySelector<HTMLButtonElement>('.b-cell:not(:disabled)')
    ;(next ?? retryBtn).focus()
  }

  const choose = (r: number, c: number) => {
    if (done) return
    const val = grid[r]?.[c]
    if (!val) return
    used.add(`${r},${c}`)
    buf.push(val)
    const joined = buf.join(' ')
    const want = target.join(' ')
    if (joined.includes(want)) {
      done = true
      box.dataset.result = 'win'
      statusEl.textContent = uploadedText
      statusEl.dataset.ok = '1'
      emit('breach', 1)
      onSuccess(copy as BreachCopy)
      collapseTimer = window.setTimeout(() => {
        box.dataset.closing = '1'
      }, 720)
      closeTimer = window.setTimeout(close, 960)
    } else if (buf.length >= 4) {
      done = true
      box.dataset.result = 'lose'
      statusEl.textContent = lockoutText
      statusEl.dataset.lose = '1'
      emit('breach', 2)
    } else {
      emit('breach', 0)
      if (axis === 'row') {
        axis = 'col'
        line = c
      } else {
        axis = 'row'
        line = r
      }
    }
    render()
  }

  const reset = () => {
    clearTimeout(closeTimer)
    clearTimeout(collapseTimer)
    delete box.dataset.result
    delete box.dataset.closing
    grid = Array.from({ length: N }, () => Array.from({ length: N }, pickHex))
    // Guarantee a solvable 3-byte alternating path starting in row 0
    const c0 = Math.floor(Math.random() * N)
    const r1 = 1 + Math.floor(Math.random() * (N - 1))
    const c2 = (c0 + 1 + Math.floor(Math.random() * (N - 1))) % N
    target = [grid[0]?.[c0] ?? '1C', grid[r1]?.[c0] ?? '55', grid[r1]?.[c2] ?? 'BD']
    buf = []
    used = new Set()
    axis = 'row'
    line = 0
    done = false
    delete statusEl.dataset.ok
    delete statusEl.dataset.lose
    render()
  }

  retryBtn.addEventListener('click', reset)
  reset()
  gridEl.querySelector<HTMLButtonElement>('.b-cell:not(:disabled)')?.setAttribute('autofocus', '')
  document.body.append(dialog)
  dialog.showModal()
  emit('breach', 0)
}
