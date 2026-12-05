/** Kiroshi Optics target telemetry classifier + diegetic clues for hold-to-scan cursor (D-60). */

let pingTimer = 0

function pingSignalMeter() {
  const m = document.querySelector<HTMLElement>('[data-sig-meter]')
  if (!m) return
  m.dataset.ping = '1'
  clearTimeout(pingTimer)
  pingTimer = window.setTimeout(() => delete m.dataset.ping, 2400)
}

export function kiroshiLabel(el: Element | null, cellX: number, cellY: number, locked: boolean, pct: number): string {
  const bar = '▮'.repeat(Math.round(pct * 4)) + '▯'.repeat(4 - Math.round(pct * 4))
  if (!el) return `KIROSHI [${String(cellX).padStart(3, '0')}:${String(cellY).padStart(3, '0')}]`
  if (!locked) return `SCAN ${bar}`

  const plus = document.documentElement.dataset.kiroshi === 'plus'

  const viking = el.closest<HTMLElement>('[data-viking]')
  if (viking) {
    if (viking.dataset.crowned === 'true') return 'ENTITY // VIKING 8B / CROWNED'
    return plus ? 'ENTITY // VIKING 8B / BOUNTY 3X AIR' : 'ENTITY // VIKING 8B / 3X BOUNCE'
  }
  if (el.closest('#learning .monitor, .arch')) return 'SYNC // WAVE 02-05-03'
  if (el.closest('[data-contact] .privacy')) {
    pingSignalMeter()
    return 'ICE // TAP SIGNAL METER'
  }
  const shelf = el.closest<HTMLElement>('.shelf')
  if (shelf) {
    const k = shelf.dataset.kind
    return k === 'cassette'
      ? 'MEDIA // VHS TAPE / TRACK OK'
      : k === 'book'
        ? 'MEDIA // HARDCOVER / PRINT'
        : plus
          ? 'MEDIA // VINYL LP / SPIN 3 FOR B-SIDE'
          : 'MEDIA // VINYL LP / 33RPM'
  }
  if (el.closest('#top .fig')) {
    return plus ? 'ID // A.CHERNOV / ALMATY / ICE LOW / CAFFEINE HIGH' : 'OPTIC // CRT FRAME / DITHER'
  }
  if (el.closest('[data-tune]')) return 'NET // BAND TUNER / BUS ON'
  if (el.closest('[data-capture]')) return plus ? 'DAEMON // SELECT TEXT + CAPTURE' : 'DAEMON // WORD CAPTURE'
  if (el.closest('[data-contact]')) return 'HOLO // SIGNAL LOCK / 0 LOG'
  if (el.closest('h1.name')) return plus ? 'ID // A.CHERNOV / KBTU / DEVOPS' : 'ID // A.CHERNOV / ALMATY'
  const ch = el.closest<HTMLElement>('[data-channel]')
  if (ch) return `NODE // CH-${ch.dataset.channel ?? '00'} / NOMINAL`
  return `KIROSHI [${String(cellX).padStart(3, '0')}:${String(cellY).padStart(3, '0')}]`
}
