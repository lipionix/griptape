/** Seamless 16 s procedural lofi retro ambient loop (C-maj / A-min): warm tape-warbled 4-bit chords + sparse lo-fi bells. */
import { bitcrush, createLfsr, createLp, expDecay, pulse, renderBuffer, TAU, tri4 } from './synth'

// 4 dreamy 4-second chords: Am9 -> Fmaj7 -> Cmaj7 -> G6 (100% in tune with site pentatonic)
const CHORDS = [
  [110.0, 164.8, 196.0, 246.9, 261.6], // Am9
  [87.3, 130.8, 164.8, 220.0, 261.6], // Fmaj7
  [130.8, 164.8, 196.0, 246.9, 329.6], // Cmaj7
  [98.0, 146.8, 196.0, 246.9, 329.6], // G6
]

// Sparse lo-fi bell melody: [startSec, freqHz, amp]
const BELLS: [number, number, number][] = [
  [1.0, 523.3, 0.22],
  [2.75, 659.3, 0.16],
  [5.25, 440.0, 0.2],
  [7.0, 523.3, 0.15],
  [9.5, 659.3, 0.22],
  [11.25, 784.0, 0.14],
  [13.5, 587.3, 0.19],
  [15.0, 440.0, 0.14],
]

export function renderAmbientLoop(ac: BaseAudioContext): AudioBuffer {
  const dur = 16
  const sr = ac.sampleRate
  const lpPad = createLp(780, sr)
  const lpBell = createLp(1800, sr)
  const lpAir = createLp(2400, sr)
  const n15 = createLfsr(15, 7331)

  // Persistent phase accumulators per chord voice for smooth pitch/wow
  const ph = CHORDS.map((c) => c.map(() => Math.random()))

  const buf = renderBuffer(ac, dur, (t, _i, rate) => {
    // Slow tape wow/flutter (±0.45% pitch drift)
    const wow = 1 + 0.0045 * Math.sin(TAU * 0.25 * t) + 0.0018 * Math.sin(TAU * 1.125 * t)

    // Smoothly crossfade between adjacent 4-second chords
    const barPos = (t / 4) % CHORDS.length
    const cIdx = Math.floor(barPos)
    const nextIdx = (cIdx + 1) % CHORDS.length
    const frac = barPos - cIdx
    const xfade = frac > 0.75 ? (frac - 0.75) / 0.25 : 0
    const wA = Math.cos(xfade * Math.PI * 0.5)
    const wB = Math.sin(xfade * Math.PI * 0.5)

    let pad = 0
    const addChord = (idx: number, weight: number) => {
      if (weight <= 0.001) return
      const notes = CHORDS[idx]
      const phases = ph[idx]
      if (!notes || !phases) return
      let sum = 0
      for (let j = 0; j < notes.length; j++) {
        const f = (notes[j] ?? 220) * wow
        phases[j] = ((phases[j] ?? 0) + f / rate) % 1
        const p = phases[j] ?? 0
        // Mix warm 4-bit triangle with subtle 25% pulse on upper voices
        sum += tri4(p) * 0.65 + (j > 0 ? pulse(p, 0.25) * 0.14 : 0)
      }
      pad += (sum / notes.length) * weight
    }
    addChord(cIdx, wA)
    addChord(nextIdx, wB)

    // Sparse lo-fi chip bells with soft delay echo
    let bell = 0
    for (const [start, f, amp] of BELLS) {
      let dt = t - start
      if (dt < 0) dt += dur
      if (dt < 1.8) {
        const env = Math.min(1, dt / 0.015) * expDecay(dt, 0.42)
        bell += (tri4(dt * f * wow) * 0.7 + pulse(dt * f * wow, 0.125) * 0.2) * amp * env
      }
      // Quiet dotted echo (+0.45 s)
      let dt2 = t - (start + 0.45)
      if (dt2 < 0) dt2 += dur
      if (dt2 < 1.2) {
        bell += tri4(dt2 * f * wow) * amp * 0.28 * expDecay(dt2, 0.35)
      }
    }

    // Gentle vinyl/tape air warmth
    const air = lpAir(n15(7500, rate)) * 0.025
    const mixed = lpPad(pad) * 0.78 + lpBell(bell) * 0.65 + air
    return bitcrush(mixed, 10)
  })

  // Seamless 80 ms loop crossfade at boundary
  const ch = buf.getChannelData(0)
  const xf = Math.min(Math.floor(sr * 0.08), Math.floor(ch.length / 4))
  for (let i = 0; i < xf; i++) {
    const a = i / xf
    const tailIdx = ch.length - xf + i
    ch[i] = (ch[i] ?? 0) * a + (ch[tailIdx] ?? 0) * (1 - a)
  }
  return buf
}
