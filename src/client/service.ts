/** Lazy-loaded CH-00 // SERVICE modal: [X/8] secret dossier, tool launchers, and session modifiers. */
import { createSecretDialog, type ModId, SECRETS, type SecretCtx } from './secret-ui'

const MODS: readonly { id: ModId; label: string; req: string }[] = [
  { id: 'crown', label: 'CROWN', req: 'CH-09' },
  { id: 'lowg', label: 'LOW-G', req: '3/8' },
  { id: 'kiroshi', label: 'KIROSHI+', req: '4/8' },
  { id: 'overdrive', label: 'OVERDRIVE', req: '8/8' },
]

export function openServiceModal(ctx: SecretCtx): void {
  const { card, open, close } = createSecretDialog('svc-dialog', 'CH-00 Service')

  const head = document.createElement('div')
  head.className = 'sec-head'
  const title = document.createElement('span')
  title.className = 'sec-title'
  title.textContent = 'CH-00 // SERVICE'
  const meta = document.createElement('span')
  meta.className = 'sec-meta'
  meta.textContent = `[${ctx.found.size}/${SECRETS.length}]${ctx.found.has('breach') ? ' DECRYPTED' : ''}`
  const closeBtn = document.createElement('button')
  closeBtn.type = 'button'
  closeBtn.className = 'sec-btn inv'
  closeBtn.textContent = '[X]'
  closeBtn.ariaLabel = 'Close'
  closeBtn.addEventListener('click', close)
  head.append(title, meta, closeBtn)

  const list = document.createElement('div')
  list.className = 'svc-list'
  const decrypted = ctx.found.has('breach')
  for (const s of SECRETS) {
    const ok = ctx.found.has(s.id)
    const row = document.createElement('div')
    row.className = 'svc-item'
    if (ok) row.dataset.ok = '1'

    const ch = document.createElement('span')
    ch.className = 'svc-ch'
    ch.textContent = s.ch

    const body = document.createElement('div')
    body.className = 'svc-body'
    const name = document.createElement('span')
    name.className = 'svc-name'
    name.textContent = ok ? s.name : 'LOCKED NODE'
    const hint = document.createElement('span')
    hint.className = 'svc-hint'
    hint.textContent = ok || decrypted ? s.clearClue : s.clue
    body.append(name, hint)

    const st = document.createElement('span')
    st.className = 'svc-state'
    st.textContent = ok ? '[OK]' : '[--]'

    row.append(ch, body, st)
    list.append(row)
  }

  const tools = document.createElement('div')
  tools.className = 'svc-bar'
  const mkTool = (label: string, fn: () => void) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.className = 'sec-btn inv'
    b.textContent = label
    b.addEventListener('click', () => {
      close()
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
  modLabel.textContent = 'SESSION MODS'
  const modBar = document.createElement('div')
  modBar.className = 'svc-mods'

  for (const m of MODS) {
    const unlocked = ctx.canMod(m.id)
    const b = document.createElement('button')
    b.type = 'button'
    b.className = 'sec-btn inv'
    b.disabled = !unlocked
    b.setAttribute('aria-pressed', String(ctx.mods[m.id]))
    const paint = () => {
      const on = ctx.mods[m.id]
      b.setAttribute('aria-pressed', String(on))
      b.textContent = unlocked ? `${m.label}: ${on ? 'ON' : 'OFF'}` : `${m.label} [${m.req}]`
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
