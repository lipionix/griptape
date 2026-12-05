/** Procedural PCM recipes for 3D media shelves, bespoke channel widgets, and IT/Linux easter eggs (D-59). */
import type { CueId } from './cues'
import {
  bitcrush,
  createBp,
  createLfsr,
  createLp,
  expDecay,
  fm,
  pulse,
  renderBuffer,
  stepEnv,
  TAU,
  tri4,
} from './synth'

export const PENTA = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3, 784, 880, 1046.5]

export function arp(
  ac: BaseAudioContext,
  notes: number[],
  stepHz: number,
  duty: 0.125 | 0.25 | 0.5,
  decay: number,
  bass = 0,
): AudioBuffer {
  let ph = 0
  let bph = 0
  return renderBuffer(ac, notes.length / stepHz + 0.03, (t, _i, sr) => {
    const f = stepEnv(t, notes, stepHz)
    ph += f / sr
    let s = pulse(ph, duty) * 0.65
    if (bass > 0) {
      bph += bass / sr
      s += tri4(bph) * 0.45
    }
    const local = t % (1 / stepHz)
    return s * expDecay(local, decay) * expDecay(Math.max(0, t - notes.length / stepHz), 0.015)
  })
}

export function synthExtraCue(ac: BaseAudioContext, id: CueId, seed: number, param: number): AudioBuffer | null {
  const sr0 = ac.sampleRate
  const n15 = createLfsr(15, seed)
  const n7 = createLfsr(7, seed + 17)

  switch (id) {
    case 'shelf.vinyl.step': {
      const bp = createBp(1200, 1.2, sr0)
      let ph = 0
      return renderBuffer(ac, 0.095, (t, _i, sr) => {
        ph += 220 / sr
        const sleeve = bp(n15(6500, sr)) * 0.55 * expDecay(t, 0.038)
        const pop = t > 0.015 && t < 0.045 ? tri4(ph) * 0.5 * expDecay(t - 0.015, 0.012) : 0
        return sleeve + pop
      })
    }
    case 'shelf.vinyl.open': {
      const open = param === 0
      let ph = 0
      const bp = createBp(1000, 1.1, sr0)
      return renderBuffer(ac, 0.175, (t, _i, sr) => {
        const f = open ? 140 + (t / 0.175) * 120 : 260 - (t / 0.175) * 120
        ph += f / sr
        return (tri4(ph) * 0.5 + bp(n15(5500, sr)) * 0.45) * expDecay(t, 0.065)
      })
    }
    case 'shelf.vhs.step': {
      const bp1 = createBp(420, 3.2, sr0)
      const bp2 = createBp(1150, 2.8, sr0)
      return renderBuffer(ac, 0.085, (t, _i, sr) => {
        const src = n7(8500, sr)
        return (bp1(src) * 0.8 + bp2(src) * 0.65) * expDecay(t, 0.025)
      })
    }
    case 'shelf.vhs.open': {
      const open = param === 0
      const bp = createBp(open ? 520 : 780, 2.5, sr0)
      return renderBuffer(ac, 0.155, (t, _i, sr) => {
        const k1 = bp(n7(7500, sr)) * expDecay(t, 0.022)
        const k2 = t > 0.055 ? bp(n7(6000, sr)) * 0.8 * expDecay(t - 0.055, 0.028) : 0
        return (k1 + k2) * 0.9
      })
    }
    case 'shelf.book.step': {
      const bp = createBp(3400, 1.1, sr0)
      const lp = createLp(900, sr0)
      return renderBuffer(ac, 0.095, (t, _i, sr) => {
        const tap = t < 0.012 ? lp(n15(4200, sr)) * 0.45 * expDecay(t, 0.005) : 0
        const paper = bp(n15(13500, sr)) * 0.72 * Math.sin(Math.min(1, t / 0.018) * Math.PI * 0.5) * expDecay(t, 0.032)
        return tap + paper
      })
    }
    case 'shelf.book.open': {
      const open = param === 0
      const bp = createBp(2800, 0.9, sr0)
      const lp = createLp(620, sr0)
      return renderBuffer(ac, 0.175, (t, _i, sr) => {
        if (!open) return lp(n15(3200, sr)) * 0.75 * expDecay(t, 0.028) + bp(n15(9000, sr)) * 0.25 * expDecay(t, 0.018)
        const grain = (t % 0.05) / 0.05
        return bp(n15(13000, sr)) * 0.78 * Math.sin(Math.PI * grain) * expDecay(t, 0.08)
      })
    }
    case 'shelf.drag': {
      const f = param === 1 ? 620 : param === 2 ? 480 : 880
      return renderBuffer(
        ac,
        0.022,
        (t, _i, sr) => (pulse(t * f, 0.25) * 0.4 + n7(9000, sr) * 0.4) * expDecay(t, 0.007),
      )
    }
    case 'learning.band': {
      const click = param >= 10
      const idx = (param % 10) % 5
      const f = PENTA[5 + idx] ?? 523.3
      return arp(ac, click ? [f, f * 2] : [f], click ? 24 : 26, 0.25, click ? 0.032 : 0.018)
    }
    case 'learning.mode': {
      if (param === 0) return arp(ac, [440, 659.3, 523.3, 784], 48, 0.125, 0.02)
      if (param === 1) {
        let ph = 0
        return renderBuffer(ac, 0.09, (t, _i, sr) => {
          ph += (330 + t * 900) / sr
          return tri4(ph) * 0.75 * expDecay(t, 0.035)
        })
      }
      return arp(ac, [587.3, 1174.7], 26, 0.125, 0.03)
    }
    case 'learning.arch':
      return arp(ac, [440, 554.4, 659.3], 24, 0.5, 0.035)
    case 'life.card.pick': {
      const bp = createBp(2200, 1.3, sr0)
      return renderBuffer(ac, 0.11, (t, _i, sr) => {
        const wipe = stepEnv(t, [0.9, 0.75, 0.6, 0.45, 0.3, 0.15], 55) * bp(n15(9500, sr)) * 0.55
        const blip = t > 0.05 ? pulse(t * 784, 0.25) * 0.45 * expDecay(t - 0.05, 0.02) : 0
        return wipe + blip
      })
    }
    case 'life.card.flip':
      return arp(ac, param === 0 ? [587.3, 880] : [880, 587.3], 22, 0.25, 0.032)
    case 'music.artist': {
      let ph = 0
      return renderBuffer(ac, 0.11, (t, _i, sr) => {
        ph += stepEnv(t, [130.8, 196], 20) / sr
        const click = t < 0.005 ? n15(9000, sr) * 0.35 : 0
        return click + tri4(ph) * 0.8 * expDecay(t, 0.045)
      })
    }
    case 'projects.capture':
      return arp(ac, [1046.5, 784, 1046.5, 1046.5], 34, 0.125, 0.025)
    case 'viking.grab':
      return arp(ac, [392, 587.3], 34, 0.25, 0.024)
    case 'viking.throw': {
      if (param === 1) return arp(ac, [293.7, 440, 587.3], 30, 0.25, 0.03)
      let ph = 0
      const bp = createBp(1900, 1.1, sr0)
      return renderBuffer(ac, 0.095, (t, _i, sr) => {
        ph += stepEnv(t, [523.3, 659.3, 784], 34) / sr
        return (pulse(ph, 0.25) * 0.48 + bp(n15(9500, sr)) * 0.45) * expDecay(t, 0.036)
      })
    }
    case 'viking.bounce': {
      let ph = 0
      return renderBuffer(ac, 0.075, (t, _i, sr) => {
        ph += stepEnv(t, [210, 140, 92], 55) / sr
        const crunch = t < 0.01 ? n7(6000, sr) * 0.35 : 0
        return crunch + tri4(ph) * 0.72 * expDecay(t, 0.026)
      })
    }
    case 'viking.bonk': {
      let ph = 0
      return renderBuffer(ac, 0.07, (t, _i, sr) => {
        ph += stepEnv(t, [329.6, 261.6], 36) / sr
        const knock = t < 0.012 ? n7(7500, sr) * 0.55 : 0
        return knock + pulse(ph, 0.5) * 0.52 * expDecay(t, 0.022)
      })
    }
    case 'viking.explode': {
      // Classic 8-bit NES/GB explosion: stepped LFSR noise clock drop + 4-bit tri/FM sub-boom + 5-bit crumble
      const lp = createLp(2600, sr0)
      const bp = createBp(680, 0.9, sr0)
      let ph = 0
      return renderBuffer(ac, 0.56, (t, _i, sr) => {
        const subHz = stepEnv(t, [190, 145, 110, 84, 66, 52, 44, 38], 22)
        ph += subHz / sr
        const clk = stepEnv(t, [11000, 8200, 6200, 4600, 3400, 2600, 2000, 1500, 1150, 900], 20)
        const crack = t < 0.035 ? n7(12000, sr) * 0.72 * expDecay(t, 0.014) : 0
        const blast = (lp(n15(clk, sr)) * 0.65 + bp(n7(clk * 0.75, sr)) * 0.5) * expDecay(t, 0.19)
        const boom = (tri4(ph) * 0.55 + fm(t, subHz, subHz * 0.5, 2.8 * expDecay(t, 0.12)) * 0.42) * expDecay(t, 0.14)
        return bitcrush(crack + blast + boom, 5)
      })
    }
    case 'egg.konami': {
      const notes = [523.3, 659.3, 784, 1046.5, 784, 1046.5]
      let ph = 0
      let bph = 0
      return renderBuffer(ac, 0.68, (t, _i, sr) => {
        if (t < 0.48) {
          ph += stepEnv(t, notes, 12.5) / sr
          bph += stepEnv(t, [130.8, 164.8, 196, 261.6, 196, 261.6], 12.5) / sr
          return (pulse(ph, 0.25) * 0.55 + tri4(bph) * 0.38) * expDecay(t % 0.08, 0.05)
        }
        return (n7(5500, sr) * 0.5 + pulse(t * 1046.5, 0.125) * 0.35) * expDecay(t - 0.48, 0.07)
      })
    }
    case 'egg.cmd': {
      if (param === 1) {
        return renderBuffer(ac, 0.22, (t) => {
          const p1 = Math.sin(TAU * 1200 * t) * expDecay(t, 0.035)
          const p2 = t > 0.09 ? Math.sin(TAU * 1200 * (t - 0.09)) * 0.55 * expDecay(t - 0.09, 0.04) : 0
          return bitcrush((p1 + p2) * 0.75, 6)
        })
      }
      if (param === 2) {
        return renderBuffer(ac, 0.2, (t) => {
          const g = t < 0.075 || (t > 0.105 && t < 0.185) ? 1 : 0
          return g * pulse(t * 180, 0.5) * 0.7
        })
      }
      return arp(ac, [523.3, 659.3, 1046.5], 16, 0.25, 0.04)
    }
    case 'egg.tty': {
      const notes = [523.3, 784, 987.8, 1046.5]
      let ph = 0
      return renderBuffer(ac, 0.48, (t, _i, sr) => {
        if (t < 0.24) {
          ph += stepEnv(t, notes, 17) / sr
          return pulse(ph, 0.25) * 0.55 * expDecay(t % 0.06, 0.04)
        }
        return fm(t - 0.24, 90, 180, 3.5 * expDecay(t - 0.24, 0.1)) * 0.6 * expDecay(t - 0.24, 0.09)
      })
    }
    case 'egg.devnull': {
      let ph = 0
      return renderBuffer(ac, 0.16, (t, _i, sr) => {
        const f = Math.max(140, 880 * 0.82 ** Math.floor(t * 60))
        ph += f / sr
        return pulse(ph, 0.25) * 0.65 * expDecay(t, 0.06)
      })
    }
    case 'cyber.relic': {
      // Biochip malfunction: harsh 7-bit digital tear + low double heartbeat pulse
      const bp = createBp(1500, 1.4, sr0)
      return renderBuffer(ac, 0.72, (t, _i, sr) => {
        const hb1 = t < 0.16 ? tri4(t * 78) * 0.75 * expDecay(t, 0.055) : 0
        const hb2 = t > 0.22 && t < 0.42 ? tri4((t - 0.22) * 68) * 0.65 * expDecay(t - 0.22, 0.06) : 0
        const gate = stepEnv(t, [1, 0.2, 0.9, 0.1, 0.8, 0.4, 0.1, 0.7, 0.2, 0.05], 16)
        const tear = gate * (bp(n7(5200, sr)) * 0.6 + pulse(t * 980, 0.125) * 0.28)
        return bitcrush(hb1 + hb2 + tear * expDecay(t, 0.34), 6)
      })
    }
    case 'cyber.blackwall': {
      // Phantom Liberty Blackwall wave: heavy crimson digital storm + falling sub-FM sweep
      const bp = createBp(950, 0.8, sr0)
      return renderBuffer(ac, 0.85, (t, _i, sr) => {
        const env = expDecay(t, 0.32)
        const sub = fm(t, Math.max(55, 160 - t * 120), 42, 4.5 * env) * 0.65
        const storm = bp(n7(6800, sr) * 0.6 + n15(11000, sr) * 0.4) * 0.65 * env
        return bitcrush(sub * env + storm, 5)
      })
    }
    case 'cyber.kiroshi':
      return arp(ac, [1046.5, 1568], 32, 0.125, 0.025)
    case 'cyber.breach': {
      if (param === 1) return arp(ac, [440, 587.3, 880, 1174.7], 18, 0.25, 0.045, 220)
      if (param === 2) return renderBuffer(ac, 0.18, (t) => pulse(t * 155, 0.5) * 0.65 * (t < 0.07 || t > 0.1 ? 1 : 0))
      return arp(ac, [659.3, 880], 40, 0.125, 0.02)
    }
    case 'cyber.holocall':
      return arp(ac, [880, 1174.7, 880, 1174.7], 28, 0.25, 0.028)
    default:
      return null
  }
}
