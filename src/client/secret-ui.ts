/** Shared secret catalog, localized copy reader, session modifiers, and native <dialog> helper. */
import type { SecretCopy } from '../i18n/locales'

export type SecretId = 'sync' | 'deck' | 'vinyl' | 'capture' | 'valhalla' | 'breach' | 'vim' | 'pong'
export type ModId = 'crown' | 'lowg' | 'kiroshi' | 'overdrive'

export interface SecretDef {
  id: SecretId
  ch: string
  name: string
  target: string
}

export const SECRETS: readonly SecretDef[] = [
  { id: 'sync', ch: 'CH-03', name: 'KERNEL SYNC', target: 'learning' },
  { id: 'deck', ch: 'CH-04', name: 'DECK CLEARED', target: 'life' },
  { id: 'vinyl', ch: 'CH-05', name: 'FULL ROTATION', target: 'albums' },
  { id: 'capture', ch: 'CH-08', name: 'WORD CAPTURED', target: 'projects' },
  { id: 'valhalla', ch: 'CH-09', name: 'PIXEL RAGNAROK', target: 'future' },
  { id: 'breach', ch: 'CH-10', name: 'ICE BREACHED', target: 'contact' },
  { id: 'vim', ch: 'TTY1', name: 'VIM ESCAPED', target: 'tty' },
  { id: 'pong', ch: 'CH-00', name: 'SIGNAL WON', target: 'pong' },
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

const FALLBACK_COPY: SecretCopy = {
  title: 'CH-00 // SERVICE',
  close: 'Close',
  decrypted: 'DECRYPTED',
  locked: 'LOCKED NODE',
  mods: 'SESSION MODS',
  on: 'ON',
  off: 'OFF',
  ttyWelcome: 'Type "help" or tap a quick command below.',
  ttyRun: 'RUN',
  pongTitle: 'CH-00 // CRT PONG',
  pongYou: 'YOU',
  pongHint: 'DRAG COURT OR W/S - FIRST TO 3',
  pongRestart: 'RESTART',
  pongLose: 'CRT WINS - PRESS RESTART',
  pongWin: 'SIGNAL WON // NODE UNLOCKED',
  noSignal: 'NO SIGNAL // GRIPTAPE',
  clues: {},
}

export function readSecretCopy(): SecretCopy {
  const raw = document.querySelector<HTMLElement>('[data-service-open]')?.dataset.secretCopy
  if (!raw) return FALLBACK_COPY
  try {
    return JSON.parse(raw) as SecretCopy
  } catch {
    return FALLBACK_COPY
  }
}

export function hasOpenDialog(): boolean {
  return document.querySelector('dialog[open]') !== null
}

let activeClose: (() => void) | null = null

export function createSecretDialog(
  cls: string,
  ariaLabel: string,
  onClose?: () => void,
  openSound: 'menu' | 'tty' = 'menu',
) {
  activeClose?.()
  const prevFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
  const dialog = document.createElement('dialog')
  dialog.className = `sec-dialog ${cls}`
  dialog.ariaLabel = ariaLabel

  const card = document.createElement('div')
  card.className = 'sec-card brackets'
  dialog.append(card)

  let closed = false
  const close = (silent = false) => {
    if (closed) return
    closed = true
    onClose?.()
    const osd = dialog.querySelector<HTMLElement>('[data-osd]')
    if (osd) document.body.append(osd)
    if (dialog.open) dialog.close()
    dialog.remove()
    if (activeClose === close) activeClose = null
    if (!silent) dispatchEvent(new CustomEvent('tv:modal', { detail: { action: 'close' } }))
    if (prevFocus?.isConnected) prevFocus.focus()
  }
  activeClose = () => close(true)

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
    dispatchEvent(new CustomEvent('tv:modal', { detail: { action: 'open', kind: openSound } }))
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
