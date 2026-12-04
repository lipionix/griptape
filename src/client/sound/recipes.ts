/** Procedural PCM recipes (UI + broadcast/TV) & lazy per-cue AudioBuffer cache (D-59). */
import { CUES, type CueId } from './cues'
import { arp, synthExtraCue } from './recipes-extra'
import {
  bitcrush,
  createBp,
  createHp,
  createLfsr,
  createLp,
  createRng,
  expDecay,
  fm,
  pulse,
  renderBuffer,
  stepEnv,
  tri4,
} from './synth'

export { CUE_IDS, CUES, type CueId, type CueSpec } from './cues'

const PENTA = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3, 784, 880, 1046.5]
const CRT_F = [260, 340, 440, 580]

const cache = new Map<string, AudioBuffer>()

function synthCue(ac: BaseAudioContext, id: CueId, variant: number, param = 0): AudioBuffer {
  const seed = (variant + 1) * 1337 + param * 97 + id.length * 31
  const extra = synthExtraCue(ac, id, seed, param)
  if (extra) return extra

  const rng = createRng(seed)
  const n15 = createLfsr(15, seed)
  const n7 = createLfsr(7, seed + 17)

  switch (id) {
    case 'ui.tick': {
      let ph = 0
      const hp = createHp(1400, ac.sampleRate)
      return renderBuffer(ac, 0.014, (t, _i, sr) => {
        ph += 1600 / sr
        return (pulse(ph, 0.125) * 0.55 + hp(n15(12000, sr)) * 0.45) * expDecay(t, 0.004)
      })
    }
    case 'ui.press': {
      let ph = 0
      return renderBuffer(ac, 0.048, (t, _i, sr) => {
        ph += stepEnv(t, [520, 340, 180], 60) / sr
        const snap = t < 0.004 ? n7(9000, sr) * 0.7 : 0
        return snap + pulse(ph, 0.25) * 0.65 * expDecay(t, 0.016)
      })
    }
    case 'ui.link':
      return arp(ac, [659.3, 987.8], 28, 0.25, 0.03)
    case 'ui.menu.open':
      return arp(ac, [440, 659.3], 36, 0.25, 0.025)
    case 'ui.menu.close':
      return arp(ac, [659.3, 440], 42, 0.25, 0.02)
    case 'ui.toggle.on':
      return arp(ac, [523.3, 659.3, 784], 32, 0.25, 0.028)
    case 'ui.toggle.off':
      return arp(ac, [392, 261.6], 24, 0.25, 0.032, 130.8)
    case 'ui.crt_dial': {
      let ph = 0
      const base = CRT_F[param & 3] ?? 440
      const fizz = 0.15 + (param & 3) * 0.12
      const bp = createBp(2600, 1.4, ac.sampleRate)
      return renderBuffer(ac, 0.068, (t, _i, sr) => {
        ph += base / sr
        const click = t < 0.004 ? n7(8000, sr) * 0.6 : 0
        return click + (pulse(ph, 0.5) * 0.55 + bp(n15(10000, sr)) * fizz) * expDecay(t, 0.024)
      })
    }
    case 'ui.lang': {
      const seq = [784, 523.3, 1046.5, 659.3]
      let ph = 0
      return renderBuffer(ac, 0.14, (t, _i, sr) => {
        ph += stepEnv(t, seq, 30) / sr
        const burst = t < 0.02 ? n15(9500, sr) * 0.35 : 0
        return (pulse(ph, 0.125) * 0.55 + burst) * expDecay(t, 0.055)
      })
    }
    case 'ui.copy':
      return arp(ac, [784, 1046.5], 20, 0.5, 0.04)
    case 'ui.click_field': {
      let ph = 0
      const lp = createLp(2200, ac.sampleRate)
      return renderBuffer(ac, 0.065, (t, _i, sr) => {
        ph += stepEnv(t, [320, 260, 210], 45) / sr
        return (tri4(ph) * 0.65 + lp(n15(7000, sr)) * 0.3) * expDecay(t, 0.022)
      })
    }
    case 'ui.etch.click': {
      const notes = Array.from({ length: 7 }, () => 600 + rng() * 1800)
      let ph = 0
      return renderBuffer(ac, 0.175, (t, _i, sr) => {
        ph += stepEnv(t, notes, 42) / sr
        return (pulse(ph, 0.125) * 0.5 + n7(6000, sr) * 0.35) * expDecay(t, 0.06)
      })
    }
    case 'ui.etch.spark':
      return renderBuffer(ac, 0.012, (t, _i, sr) => n7(11000, sr) * 0.7 * expDecay(t, 0.004))
    case 'channel.switch': {
      const chunkOnly = param < 0
      const settle = PENTA[Math.max(0, param) % PENTA.length] ?? 440
      let ph = 0
      let tph = 0
      const bp = createBp(1800, 0.9, ac.sampleRate)
      return renderBuffer(ac, chunkOnly ? 0.11 : 0.68, (t, _i, sr) => {
        tph += stepEnv(t, [180, 110, 75], 60) / sr
        const chunk = t < 0.07 ? (tri4(tph) * 0.75 + n7(5500, sr) * 0.4) * expDecay(t, 0.024) : 0
        if (chunkOnly) return chunk
        const gate = t > 0.04 && t < 0.44 ? stepEnv(t, [1, 0.5, 0.9, 0.3, 0.8, 0.2, 0.6, 0.15, 0.4, 0.1], 24) : 0
        const snow = gate * bp(n15(8500, sr) * 0.65 + n7(3200, sr) * 0.35) * 0.65
        ph += settle / sr
        const tone = t > 0.36 ? pulse(ph, 0.25) * 0.32 * expDecay(t - 0.36, 0.11) : 0
        return chunk + snow + tone
      })
    }
    case 'channel.preview': {
      const f = PENTA[Math.max(0, param) % PENTA.length] ?? 440
      let ph = 0
      return renderBuffer(ac, 0.036, (t, _i, sr) => {
        ph += f / sr
        return pulse(ph, 0.125) * 0.7 * expDecay(t, 0.013)
      })
    }
    case 'tape.catch': {
      let ph = 0
      return renderBuffer(ac, 0.09, (t, _i, sr) => {
        ph += stepEnv(t, [240, 160, 115, 95], 50) / sr
        const click = t < 0.008 ? n7(7000, sr) * 0.5 : 0
        return click + tri4(ph) * 0.75 * expDecay(t, 0.03)
      })
    }
    case 'tv.boot': {
      const lp = createLp(2400, ac.sampleRate)
      let ph = 0
      return renderBuffer(ac, 0.42, (t, _i, sr) => {
        ph += 120 / sr
        const relay = t < 0.04 ? (tri4(t * 150) * 0.6 + n7(6000, sr) * 0.28) * expDecay(t, 0.012) : 0
        const fizz =
          t > 0.02 && t < 0.26
            ? lp(n15(8000, sr)) * 0.3 * Math.min(1, (t - 0.02) / 0.06) * expDecay(Math.max(0, t - 0.12), 0.1)
            : 0
        const hum = tri4(ph) * 0.2 * Math.min(1, t / 0.14) * expDecay(t, 0.5)
        return relay + fizz + hum
      })
    }
    case 'sound.on': {
      let ph = 0
      let bph = 0
      return renderBuffer(ac, 0.54, (t, _i, sr) => {
        const relay = t < 0.05 ? (tri4(t * 120) * 0.65 + n7(6000, sr) * 0.3) * expDecay(t, 0.018) : 0
        const fizz = t > 0.04 && t < 0.22 ? n15(9000, sr) * 0.28 * ((t - 0.04) / 0.18) * expDecay(t - 0.15, 0.05) : 0
        const note = t > 0.16 ? stepEnv(t - 0.16, [523.3, 784, 1046.5], 12) : 0
        if (note) {
          ph += note / sr
          bph += 261.6 / sr
        }
        const chime = note ? (pulse(ph, 0.25) * 0.48 + tri4(bph) * 0.22) * expDecay(t - 0.16, 0.15) : 0
        return relay + fizz + chime
      })
    }
    case 'crt.degauss': {
      const lp = createLp(1400, ac.sampleRate)
      return renderBuffer(ac, 0.68, (t, _i, sr) => {
        const env = expDecay(t, 0.24)
        const coil = fm(t, 60, 120, 5.5 * env) * 0.72 + fm(t, 120, 60, 2.5 * env) * 0.35
        const crackle = t < 0.14 ? lp(n15(10000, sr)) * 0.45 * expDecay(t, 0.045) : 0
        return bitcrush(coil * env + crackle, 7)
      })
    }
    default:
      return renderBuffer(ac, 0.02, () => 0)
  }
}

/** Lazy cached buffer lookup for a cue + variant + optional numeric param. */
export function getBuffer(ac: BaseAudioContext, id: CueId, variant: number, param = 0): AudioBuffer {
  const spec = CUES[id]
  const v = ((variant % spec.variants) + spec.variants) % spec.variants
  const key = `${id}:${v}:${param}`
  let buf = cache.get(key)
  if (!buf) {
    buf = synthCue(ac, id, v, param)
    cache.set(key, buf)
  }
  return buf
}

export function clearRecipeCache(): void {
  cache.clear()
}
