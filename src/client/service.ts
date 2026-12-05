/** Lazy-loaded CH-00 // SERVICE modal: [X/8] localized secret dossier, tool launchers, and session modifiers. */
import { createSecretDialog, type ModId, readSecretCopy, SECRETS, type SecretCtx } from './secret-ui'

const MODS: readonly { id: ModId; label: string; req: string }[] = [
  { id: 'crown', label: 'CROWN', req: 'CH-09' },
  { id: 'lowg', label: 'LOW-G', req: '3/8' },
  { id: 'kiroshi', label: 'KIROSHI+', req: '4/8' },
  { id: 'overdrive', label: 'OVERDRIVE', req: '8/8' },
]

export function openServiceModal(ctx: SecretCtx): void {
  const copy = readSecretCopy()
  const { card, open, close } = createSecretDialog('svc-dialog', copy.title)

  const head = document.createElement('div')
  head.className = 'sec-head'
  const title = document.createElement('span')
  title.className = 'sec-title'
  title.textContent = copy.title
  const meta = document.createElement('span')
  meta.className = 'sec-meta'
  meta.textContent = `[${ctx.found.size}/${SECRETS.length}]${ctx.found.has('breach') ? ` ${copy.decrypted}` : ''}`
  const closeBtn = document.createElement('button')
  closeBtn.type = 'button'
  closeBtn.className = 'sec-btn inv'
  closeBtn.dataset.quietClick = '1'
  closeBtn.textContent = '[X]'
  closeBtn.ariaLabel = copy.close
  closeBtn.addEventListener('click', () => close())
  head.append(title, meta, closeBtn)

  const list = document.createElement('div')
  list.className = 'svc-list'
  const decrypted = ctx.found.has('breach')
  const prefix = document.querySelector<HTMLElement>('[data-osd]')?.dataset.prefix ?? 'CH'
  for (const s of SECRETS) {
    const ok = ctx.found.has(s.id)
    const row = document.createElement('button')
    row.type = 'button'
    row.className = 'svc-item'
    row.dataset.quietClick = '1'
    if (ok) row.dataset.ok = '1'

    const ch = document.createElement('span')
    ch.className = 'svc-ch'
    ch.textContent = s.ch.startsWith('CH-') ? `${prefix}-${s.ch.slice(3)}` : s.ch

    const body = document.createElement('span')
    body.className = 'svc-body'
    const name = document.createElement('span')
    name.className = 'svc-name'
    name.textContent = ok ? s.name : copy.locked
    const hint = document.createElement('span')
    hint.className = 'svc-hint'
    const pair = copy.clues[s.id]
    hint.textContent = pair ? (ok || decrypted ? pair[1] : pair[0]) : ''
    body.append(name, hint)

    const st = document.createElement('span')
    st.className = 'svc-state'
    st.textContent = ok ? '[OK]' : '[--]'

    row.append(ch, body, st)
    row.addEventListener('click', () => {
      close(true)
      if (s.target === 'tty') ctx.openTty()
      else if (s.target === 'pong') ctx.openPong()
      else ctx.host.jump(s.target)
    })
    list.append(row)
  }

  const tools = document.createElement('div')
  tools.className = 'svc-bar'
  const mkTool = (label: string, fn: () => void) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.className = 'sec-btn inv'
    b.dataset.quietClick = '1'
    b.textContent = label
    b.addEventListener('click', () => {
      close(true)
      fn()
    })
    return b
  }
  tools.append(
    mkTool('TTY1', () => ctx.openTty()),
    mkTool('PONG', () => ctx.openPong()),
    mkTool('BREACH', () => ctx.openBreach()),
    mkTool('DEGAUSS', () => {
      dispatchEvent(new Event('tv:degauss'))
      ctx.host.degauss()
    }),
  )

  const modWrap = document.createElement('div')
  modWrap.className = 'svc-group'
  const modLabel = document.createElement('span')
  modLabel.className = 'svc-label'
  modLabel.textContent = copy.mods
  const modBar = document.createElement('div')
  modBar.className = 'svc-mods'

  for (const m of MODS) {
    const unlocked = ctx.canMod(m.id)
    const b = document.createElement('button')
    b.type = 'button'
    b.className = 'sec-btn inv'
    b.dataset.modBtn = m.id
    b.disabled = !unlocked
    const paint = () => {
      const on = ctx.mods[m.id]
      b.setAttribute('aria-pressed', String(on))
      b.textContent = unlocked ? `${m.label}: ${on ? copy.on : copy.off}` : `${m.label} [${m.req}]`
    }
    paint()
    b.addEventListener('click', () => {
      ctx.toggleMod(m.id)
      paint()
    })
    modBar.append(b)
  }
  modWrap.append(modLabel, modBar)

  card.append(head, list, tools, modWrap)
  open()
  closeBtn.focus()
}
