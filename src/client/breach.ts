/** Lazy-loaded Cyberpunk 2077 Breach Protocol 4x4 hex matrix mini-game (D-60). */

const HEX = ['1C', '55', 'BD', 'E9', '7A'] as const
const N = 4

let activeClose: (() => void) | null = null

export function openBreach(onSuccess: () => void): void {
  if (activeClose) {
    activeClose()
    return
  }

  const emit = (kind: string, param = 0) => dispatchEvent(new CustomEvent('tv:cyber', { detail: { kind, param } }))
  const pickHex = () => HEX[Math.floor(Math.random() * HEX.length)] ?? '1C'

  const wrap = document.createElement('div')
  wrap.className = 'breach-wrap'
  wrap.setAttribute('role', 'dialog')
  wrap.setAttribute('aria-modal', 'true')
  wrap.setAttribute('aria-label', 'Breach Protocol')

  const box = document.createElement('div')
  box.className = 'breach brackets'
  const head = document.createElement('div')
  head.className = 'b-head'
  const title = document.createElement('span')
  title.textContent = 'BREACH PROTOCOL // 4x4'
  const closeBtn = document.createElement('button')
  closeBtn.type = 'button'
  closeBtn.className = 'b-btn'
  closeBtn.textContent = '[X]'
  head.append(title, closeBtn)

  const seqEl = document.createElement('div')
  seqEl.className = 'b-row'
  const bufEl = document.createElement('div')
  bufEl.className = 'b-row'
  const gridEl = document.createElement('div')
  gridEl.className = 'b-grid'
  const foot = document.createElement('div')
  foot.className = 'b-foot'
  const statusEl = document.createElement('span')
  const retryBtn = document.createElement('button')
  retryBtn.type = 'button'
  retryBtn.className = 'b-btn'
  retryBtn.textContent = 'RETRY'
  foot.append(statusEl, retryBtn)

  box.append(head, seqEl, bufEl, gridEl, foot)
  wrap.append(box)
  document.body.append(wrap)

  let grid: string[][] = []
  let target: string[] = []
  let buf: string[] = []
  let used = new Set<string>()
  let axis: 'row' | 'col' = 'row'
  let line = 0
  let done = false
  let closeTimer: number | undefined

  const close = () => {
    clearTimeout(closeTimer)
    removeEventListener('keydown', onKey)
    wrap.remove()
    activeClose = null
  }
  activeClose = close

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      close()
    }
  }
  addEventListener('keydown', onKey)
  closeBtn.addEventListener('click', close)
  wrap.addEventListener('click', (e) => {
    if (e.target === wrap) close()
  })

  const render = () => {
    seqEl.textContent = `DAEMON  ${target.join(' ')}`
    bufEl.textContent = `BUFFER  ${Array.from({ length: 4 }, (_, i) => buf[i] ?? '__').join(' ')}`
    gridEl.textContent = ''
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const b = document.createElement('button')
        b.type = 'button'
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
    if (!done) statusEl.textContent = `${axis === 'row' ? 'ROW' : 'COL'} 0${line + 1}`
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
      statusEl.textContent = 'DAEMON UPLOADED // ICE BREACHED'
      statusEl.dataset.ok = '1'
      emit('breach', 1)
      onSuccess()
      closeTimer = window.setTimeout(close, 950)
    } else if (buf.length >= 4) {
      done = true
      statusEl.textContent = 'ICE LOCKOUT // BUFFER FULL'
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
    render()
  }

  retryBtn.addEventListener('click', reset)
  reset()
  emit('breach', 0)
}
