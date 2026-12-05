/** Cue metadata table for all procedural 8-bit/CRT cues (D-59, docs/specs/sound-cues.md). */

export type BusId = 'ui' | 'fx' | 'bed'

export interface CueSpec {
  bus: BusId
  db: number
  variants: number
  detune: number
  limitMs: number
  voices: number
  flags: number
}

export type CueId =
  | 'ui.tick'
  | 'ui.press'
  | 'ui.link'
  | 'ui.menu.open'
  | 'ui.menu.close'
  | 'ui.toggle.on'
  | 'ui.toggle.off'
  | 'ui.crt_dial'
  | 'ui.lang'
  | 'ui.copy'
  | 'ui.click_field'
  | 'ui.etch.click'
  | 'ui.etch.spark'
  | 'channel.switch'
  | 'channel.preview'
  | 'tape.rewind'
  | 'tape.catch'
  | 'sound.on'
  | 'tv.boot'
  | 'crt.degauss'
  | 'cursor.scan'
  | 'shelf.vinyl.step'
  | 'shelf.vinyl.open'
  | 'shelf.vhs.step'
  | 'shelf.vhs.open'
  | 'shelf.book.step'
  | 'shelf.book.open'
  | 'shelf.drag'
  | 'learning.band'
  | 'learning.mode'
  | 'learning.arch'
  | 'life.card.pick'
  | 'life.card.flip'
  | 'music.artist'
  | 'projects.capture'
  | 'viking.grab'
  | 'viking.throw'
  | 'viking.bounce'
  | 'viking.bonk'
  | 'viking.explode'
  | 'egg.konami'
  | 'egg.cmd'
  | 'egg.tty'
  | 'egg.devnull'
  | 'cyber.relic'
  | 'cyber.blackwall'
  | 'cyber.kiroshi'
  | 'cyber.breach'
  | 'cyber.holocall'
  | 'bed.room'

// Compact table: id:bus(u/f/b),db,variants,detune,limitMs,voices,flags(1=duck,2=pokeBed,4=animOnly,8=noTouch,16=live)
const RAW =
  'ui.tick:u,-30,4,35,60,2,8|ui.press:u,-20,3,30,35,3|ui.link:u,-21,2,10,50,2|ui.menu.open:u,-21,2,10,60,2|ui.menu.close:u,-22,2,10,60,2|ui.toggle.on:u,-18,2,8,60,2|ui.toggle.off:u,-18,2,8,60,2|ui.crt_dial:u,-19,2,15,45,2|ui.lang:f,-19,2,18,120,1|ui.copy:u,-18,2,8,80,2|ui.click_field:f,-26,4,40,45,3,4|ui.etch.click:u,-22,3,35,90,2,4|ui.etch.spark:u,-34,4,40,140,2,12|channel.switch:f,-21,3,20,80,1,3|channel.preview:u,-27,2,8,70,2,8|tape.rewind:b,-26,1,0,0,1,20|tape.catch:f,-21,2,25,120,1,4|sound.on:f,-22,2,8,200,1,3|tv.boot:f,-20,2,10,300,1,3|crt.degauss:f,-14,2,20,250,1,7|cursor.scan:b,-29,1,0,0,1,28|shelf.vinyl.step:f,-21,3,25,55,2|shelf.vinyl.open:f,-20,2,18,80,2|shelf.vhs.step:f,-20,3,28,55,2|shelf.vhs.open:f,-19,2,20,80,2|shelf.book.step:f,-22,3,28,55,2|shelf.book.open:f,-20,2,20,80,2|shelf.drag:u,-26,4,35,55,2,4|learning.band:u,-20,2,8,50,3|learning.mode:u,-19,2,12,60,2|learning.arch:u,-19,2,8,100,2|life.card.pick:u,-21,3,25,60,2|life.card.flip:u,-20,2,10,60,2|music.artist:u,-20,2,12,60,2|projects.capture:u,-18,2,8,80,2|viking.grab:u,-20,3,25,40,2|viking.throw:f,-20,3,22,60,2|viking.bounce:f,-21,3,35,45,3|viking.bonk:f,-20,3,35,45,3|viking.explode:f,-14,2,20,250,1,7|egg.konami:f,-14,2,8,300,1,7|egg.cmd:f,-17,2,10,120,2,6|egg.tty:f,-15,2,10,250,1,7|egg.devnull:f,-21,2,20,120,1,4|cyber.relic:f,-18,2,15,300,1,7|cyber.blackwall:f,-18,2,18,350,1,7|cyber.kiroshi:u,-22,2,10,120,2,4|cyber.breach:u,-19,2,12,45,2|cyber.holocall:u,-20,2,8,100,2|bed.room:b,-46,1,0,0,1,20'

export const CUES = Object.fromEntries(
  RAW.split('|').map((row) => {
    const [id, rest] = row.split(':')
    const [b, db = 0, v = 1, det = 0, lim = 0, voi = 1, fl = 0] = (rest ?? '').split(',').map((x, i) => (i ? +x : x))
    return [
      id,
      {
        bus: b === 'f' ? 'fx' : b === 'b' ? 'bed' : 'ui',
        db: db as number,
        variants: v as number,
        detune: det as number,
        limitMs: lim as number,
        voices: voi as number,
        flags: fl as number,
      },
    ]
  }),
) as Record<CueId, CueSpec>

export const CUE_IDS = Object.keys(CUES) as CueId[]
