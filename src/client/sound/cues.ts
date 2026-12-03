/** Cue metadata table for all procedural 8-bit/CRT cues (D-59, docs/specs/sound-cues.md). */

export type BusId = 'ui' | 'fx' | 'bed'

export interface CueSpec {
  bus: BusId
  db: number
  variants: number
  detune: number
  limitMs: number
  voices: number
  duck?: boolean
  pokeBed?: boolean
  animOnly?: boolean
  noTouch?: boolean
  live?: boolean
}

export const CUES = {
  // A. Global UI & Chrome
  'ui.tick': { bus: 'ui', db: -30, variants: 4, detune: 35, limitMs: 60, voices: 2, noTouch: true },
  'ui.press': { bus: 'ui', db: -20, variants: 3, detune: 30, limitMs: 35, voices: 3 },
  'ui.link': { bus: 'ui', db: -21, variants: 2, detune: 10, limitMs: 50, voices: 2 },
  'ui.menu.open': { bus: 'ui', db: -21, variants: 2, detune: 10, limitMs: 60, voices: 2 },
  'ui.menu.close': { bus: 'ui', db: -22, variants: 2, detune: 10, limitMs: 60, voices: 2 },
  'ui.toggle.on': { bus: 'ui', db: -18, variants: 2, detune: 8, limitMs: 60, voices: 2 },
  'ui.toggle.off': { bus: 'ui', db: -18, variants: 2, detune: 8, limitMs: 60, voices: 2 },
  'ui.crt_dial': { bus: 'ui', db: -19, variants: 2, detune: 15, limitMs: 45, voices: 2 },
  'ui.lang': { bus: 'fx', db: -19, variants: 2, detune: 18, limitMs: 120, voices: 1 },
  'ui.copy': { bus: 'ui', db: -18, variants: 2, detune: 8, limitMs: 80, voices: 2 },
  'ui.click_field': { bus: 'fx', db: -26, variants: 4, detune: 40, limitMs: 45, voices: 3, animOnly: true },
  'ui.etch.click': { bus: 'ui', db: -22, variants: 3, detune: 35, limitMs: 90, voices: 2, animOnly: true },
  'ui.etch.spark': {
    bus: 'ui',
    db: -34,
    variants: 4,
    detune: 40,
    limitMs: 140,
    voices: 2,
    animOnly: true,
    noTouch: true,
  },

  // B. Broadcast, TV & Field System
  'channel.switch': { bus: 'fx', db: -21, variants: 3, detune: 20, limitMs: 80, voices: 1, duck: true, pokeBed: true },
  'channel.preview': { bus: 'ui', db: -27, variants: 2, detune: 8, limitMs: 70, voices: 2, noTouch: true },
  'tape.rewind': { bus: 'bed', db: -26, variants: 1, detune: 0, limitMs: 0, voices: 1, animOnly: true, live: true },
  'tape.catch': { bus: 'fx', db: -21, variants: 2, detune: 25, limitMs: 120, voices: 1, animOnly: true },
  'power.off': { bus: 'fx', db: -22, variants: 2, detune: 15, limitMs: 200, voices: 1, duck: true, animOnly: true },
  'power.on': { bus: 'fx', db: -22, variants: 2, detune: 8, limitMs: 200, voices: 1, duck: true, pokeBed: true },
  'crt.degauss': {
    bus: 'fx',
    db: -14,
    variants: 2,
    detune: 20,
    limitMs: 250,
    voices: 1,
    duck: true,
    pokeBed: true,
    animOnly: true,
  },
  'cursor.scan': {
    bus: 'bed',
    db: -29,
    variants: 1,
    detune: 0,
    limitMs: 0,
    voices: 1,
    animOnly: true,
    noTouch: true,
    live: true,
  },

  // C. 3D Media Shelves
  'shelf.vinyl.step': { bus: 'fx', db: -21, variants: 3, detune: 25, limitMs: 55, voices: 2 },
  'shelf.vinyl.open': { bus: 'fx', db: -20, variants: 2, detune: 18, limitMs: 80, voices: 2 },
  'shelf.vhs.step': { bus: 'fx', db: -20, variants: 3, detune: 28, limitMs: 55, voices: 2 },
  'shelf.vhs.open': { bus: 'fx', db: -19, variants: 2, detune: 20, limitMs: 80, voices: 2 },
  'shelf.book.step': { bus: 'fx', db: -22, variants: 3, detune: 28, limitMs: 55, voices: 2 },
  'shelf.book.open': { bus: 'fx', db: -20, variants: 2, detune: 20, limitMs: 80, voices: 2 },
  'shelf.drag': { bus: 'ui', db: -26, variants: 4, detune: 35, limitMs: 55, voices: 2, animOnly: true },

  // D. Bespoke Channel Widgets
  'learning.band': { bus: 'ui', db: -20, variants: 2, detune: 8, limitMs: 50, voices: 3 },
  'learning.mode': { bus: 'ui', db: -19, variants: 2, detune: 12, limitMs: 60, voices: 2 },
  'learning.arch': { bus: 'ui', db: -19, variants: 2, detune: 8, limitMs: 100, voices: 2 },
  'life.card.pick': { bus: 'ui', db: -21, variants: 3, detune: 25, limitMs: 60, voices: 2 },
  'life.card.flip': { bus: 'ui', db: -20, variants: 2, detune: 10, limitMs: 60, voices: 2 },
  'music.artist': { bus: 'ui', db: -20, variants: 2, detune: 12, limitMs: 60, voices: 2 },
  'projects.capture': { bus: 'ui', db: -18, variants: 2, detune: 8, limitMs: 80, voices: 2 },
  'viking.grab': { bus: 'ui', db: -20, variants: 3, detune: 25, limitMs: 40, voices: 2 },
  'viking.throw': { bus: 'fx', db: -20, variants: 3, detune: 22, limitMs: 60, voices: 2 },
  'viking.bounce': { bus: 'fx', db: -21, variants: 3, detune: 35, limitMs: 45, voices: 3 },
  'viking.bonk': { bus: 'fx', db: -20, variants: 3, detune: 35, limitMs: 45, voices: 3 },

  // E. Easter Eggs & Activity Bed
  'egg.konami': {
    bus: 'fx',
    db: -14,
    variants: 2,
    detune: 8,
    limitMs: 300,
    voices: 1,
    duck: true,
    pokeBed: true,
    animOnly: true,
  },
  'egg.cmd': { bus: 'fx', db: -17, variants: 2, detune: 10, limitMs: 120, voices: 2, pokeBed: true, animOnly: true },
  'egg.tty': {
    bus: 'fx',
    db: -15,
    variants: 2,
    detune: 10,
    limitMs: 250,
    voices: 1,
    duck: true,
    pokeBed: true,
    animOnly: true,
  },
  'egg.devnull': { bus: 'fx', db: -21, variants: 2, detune: 20, limitMs: 120, voices: 1, animOnly: true },
  'cyber.relic': {
    bus: 'fx',
    db: -18,
    variants: 2,
    detune: 15,
    limitMs: 300,
    voices: 1,
    duck: true,
    pokeBed: true,
    animOnly: true,
  },
  'cyber.blackwall': {
    bus: 'fx',
    db: -18,
    variants: 2,
    detune: 18,
    limitMs: 350,
    voices: 1,
    duck: true,
    pokeBed: true,
    animOnly: true,
  },
  'cyber.kiroshi': { bus: 'ui', db: -22, variants: 2, detune: 10, limitMs: 120, voices: 2, animOnly: true },
  'cyber.breach': { bus: 'ui', db: -19, variants: 2, detune: 12, limitMs: 45, voices: 2 },
  'cyber.holocall': { bus: 'ui', db: -20, variants: 2, detune: 8, limitMs: 100, voices: 2 },
  'bed.room': { bus: 'bed', db: -46, variants: 1, detune: 0, limitMs: 0, voices: 1, animOnly: true, live: true },
} as const satisfies Record<string, CueSpec>

export type CueId = keyof typeof CUES
export const CUE_IDS = Object.keys(CUES) as CueId[]
