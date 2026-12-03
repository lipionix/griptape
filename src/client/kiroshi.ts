/** Kiroshi Optics target telemetry classifier for hold-to-scan cursor (D-60). */

export function kiroshiLabel(el: Element | null, cellX: number, cellY: number, locked: boolean, pct: number): string {
  const bar = '▮'.repeat(Math.round(pct * 4)) + '▯'.repeat(4 - Math.round(pct * 4))
  if (!el) return `KIROSHI [${String(cellX).padStart(3, '0')}:${String(cellY).padStart(3, '0')}]`
  if (!locked) return `SCAN ${bar}`
  if (el.closest('[data-viking]')) return 'ENTITY // VIKING_8B · ICE:0'
  const shelf = el.closest<HTMLElement>('.shelf')
  if (shelf) {
    const k = shelf.dataset.kind
    return k === 'cassette'
      ? 'MEDIA // VHS_TAPE · TRACK:OK'
      : k === 'book'
        ? 'MEDIA // HARDCOVER · PRINT'
        : 'MEDIA // VINYL_LP · 33RPM'
  }
  if (el.closest('.fig')) return 'OPTIC // CRT_FRAME · DITHER'
  if (el.closest('[data-tune]')) return 'NET // BAND_TUNER · BUS:ON'
  if (el.closest('[data-capture]')) return 'DAEMON // WORD_CAPTURE'
  if (el.closest('[data-contact]')) return 'HOLO // SIGNAL_LOCK · 0_LOG'
  if (el.closest('h1.name')) return 'ID // A.CHERNOV · ALMATY'
  const ch = el.closest<HTMLElement>('[data-channel]')
  if (ch) return `NODE // CH-${ch.dataset.channel ?? '00'} · NOMINAL`
  return `KIROSHI [${String(cellX).padStart(3, '0')}:${String(cellY).padStart(3, '0')}]`
}
