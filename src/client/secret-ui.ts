/** Shared secret catalog, session state, modifiers, and native <dialog> helper. */

export type SecretId = 'sync' | 'deck' | 'vinyl' | 'capture' | 'valhalla' | 'breach' | 'vim' | 'pong'
export type ModId = 'crown' | 'lowg' | 'kiroshi' | 'overdrive'

export interface SecretDef {
  id: SecretId
  ch: string
  name: string
  clue: string
  clearClue: string
}

export const SECRETS: readonly SecretDef[] = [
  {
    id: 'sync',
    ch: 'CH-03',
    name: 'KERNEL SYNC',
    clue: 'Scan the Linux monitor in CH-03 to read the band sequence.',
    clearClue: 'CH-03: set tuner to WAVE, then tap bands 02 / 05 / 03.',
  },
  {
    id: 'deck',
    ch: 'CH-04',
    name: 'DECK CLEARED',
    clue: 'Inspect the reverse side of every specimen card in CH-04.',
    clearClue: 'CH-04: flip all 5 cards in the Life deck.',
  },
  {
    id: 'vinyl',
    ch: 'CH-05',
    name: 'B-SIDE LOCK',
    clue: 'Spin three different records on the CH-05 turntable.',
    clearClue: 'CH-05: play 3 distinct vinyl records.',
  },
  {
    id: 'capture',
    ch: 'CH-08',
    name: 'WORD CAPTURED',
    clue: 'Feed CH-08 a real highlighted word from the page or tty1.',
    clearClue: 'Highlight any text on the page and click Capture in CH-08 (or tty1: capture <word>).',
  },
  {
    id: 'valhalla',
    ch: 'CH-09',
    name: 'VALHALLA AIR',
    clue: 'Too many walls, not enough gravity. Ricochet the Viking.',
    clearClue: 'CH-09: throw the Viking for 3 wall/ceiling bounces in one throw.',
  },
  {
    id: 'breach',
    ch: 'CH-10',
    name: 'ICE BREACHED',
    clue: 'Scan the CH-10 privacy box, then crack the 4x4 hex matrix.',
    clearClue: 'Open Breach Protocol (signal meter or CH-00) and upload the 3-byte daemon.',
  },
  {
    id: 'vim',
    ch: 'TTY1',
    name: 'VIM ESCAPED',
    clue: 'Open tty1 (backtick or ~/cwd), enter vim, and escape cleanly.',
    clearClue: 'Open tty1, run vim, then type :q! to exit.',
  },
  {
    id: 'pong',
    ch: 'CH-00',
    name: 'SIGNAL WON',
    clue: 'Beat the CRT paddle to 3 points in service diagnostics.',
    clearClue: 'Launch CRT Pong from CH-00, tty1, or Konami code and score 3 points.',
  },
] as const

export interface SecretHost {
  enabled: () => boolean
  degauss: () => void
  glitch: () => void
  relic: () => void
  blackwall: () => void
  jump: (id: string) => void
}

export interface SecretCtx {
  host: SecretHost
  found: Set<SecretId>
  mods: Record<ModId, boolean>
  mark: (id: SecretId, big: string, small: string, fx?: 'degauss' | 'glitch' | 'relic' | 'blackwall') => void
  toggleMod: (id: ModId) => boolean
  canMod: (id: ModId) => boolean
  openService: () => void
  openTty: () => void
  openPong: () => void
  openBreach: () => void
}

export function hasOpenDialog(): boolean {
  return document.querySelector('dialog[open]') !== null
}

let activeClose: (() => void) | null = null

export function closeSecretDialog() {
  activeClose?.()
}

export function createSecretDialog(cls: string, ariaLabel: string, onClose?: () => void) {
  activeClose?.()
  const prevFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
  const dialog = document.createElement('dialog')
  dialog.className = `sec-dialog ${cls}`
  dialog.ariaLabel = ariaLabel

  const card = document.createElement('div')
  card.className = 'sec-card brackets'
  dialog.append(card)

  let closed = false
  const close = () => {
    if (closed) return
    closed = true
    onClose?.()
    if (dialog.open) dialog.close()
    dialog.remove()
    if (activeClose === close) activeClose = null
    if (prevFocus?.isConnected) prevFocus.focus()
  }
  activeClose = close

  let backdropPtr: number | undefined
  dialog.addEventListener('cancel', (e) => {
    e.preventDefault()
    close()
  })
  dialog.addEventListener('pointerdown', (e) => {
    backdropPtr = e.target === dialog ? e.pointerId : undefined
  })
  dialog.addEventListener('pointerup', (e) => {
    if (backdropPtr === e.pointerId && e.target === dialog) close()
  })

  const open = () => {
    document.body.append(dialog)
    dialog.showModal()
  }

  return { dialog, card, open, close }
}

export function applyModifiers(mods: Record<ModId, boolean>) {
  const viking = document.querySelector<HTMLElement>('[data-viking]')
  if (viking) {
    if (mods.crown) viking.dataset.crowned = 'true'
    else delete viking.dataset.crowned
    if (mods.lowg) viking.dataset.lowg = 'true'
    else delete viking.dataset.lowg
  }
  const root = document.documentElement
  if (mods.kiroshi) root.dataset.kiroshi = 'plus'
  else delete root.dataset.kiroshi
  if (mods.overdrive) root.dataset.overdrive = 'on'
  else delete root.dataset.overdrive
}
