/** Seamless 16 s procedural lofi retro ambient loop (C-maj / A-min): warm tape-warbled 4-bit chords + sparse lo-fi bells. */
import { bitcrush, clamp, createLfsr, createLp, crossfadePcm, expDecay, midiHz, pulse, TAU, tri4 } from './synth'

// 4 dreamy 4-second chords (MIDI -> Hz precomputed once): Am9 -> Fmaj7 -> Cmaj7 -> G6
const CHORD_HZ = [
  [45, 52, 55, 59, 60],
  [41, 48, 52, 57, 60],
  [48, 52, 55, 59, 64],
  [43, 50, 55, 59, 64],
].map((c) => c.map(midiHz))

const BELLS: readonly [number, number, number][] = (
  [
    [1, 72, 0.22],
    [2.75, 76, 0.16],
    [5.25, 69, 0.2],
    [7, 72, 0.15],
    [9.5, 76, 0.22],
    [11.25, 79, 0.14],
    [13.5, 74, 0.19],
    [15, 69, 0.14],
  ] as const
).map(([start, m, amp]) => [start, midiHz(m), amp] as const)

/** Pure off-thread-safe PCM synthesis for the 16 s ambient bed (inverted bell spans, zero DOM). */
export function synthAmbientPcm(sr: number): Float32Array {
  const dur = 16
  const len = Math.max(1, Math.ceil(dur * sr))
  const bellBuf = new Float32Array(len)

  // Inverted bell loop: only touch samples inside each bell's active envelope + echo span
  for (const [start, hz, amp] of BELLS) {
    const i0 = Math.floor(start * sr)
    const span1 = Math.min(len, Math.ceil(1.8 * sr))
    for (let k = 0; k < span1; k++) {
      const idx = (i0 + k) % len
      const t = idx / sr
      const dt = k / sr
      const wow = 1 + 0.0045 * Math.sin(TAU * 0.25 * t) + 0.0018 * Math.sin(TAU * 1.125 * t)
      const fw = hz * wow
      const env = amp * (dt < 0.015 ? dt / 0.015 : 1) * expDecay(dt, 0.42)
      bellBuf[idx] = (bellBuf[idx] ?? 0) + (tri4(dt * fw) * 0.7 + pulse(dt * fw, 0.125) * 0.2) * env
    }
    const i1 = Math.floor((start + 0.45) * sr)
    const span2 = Math.min(len, Math.ceil(1.2 * sr))
    for (let k = 0; k < span2; k++) {
      const idx = (i1 + k) % len
      const t = idx / sr
      const dt2 = k / sr
      const wow = 1 + 0.0045 * Math.sin(TAU * 0.25 * t) + 0.0018 * Math.sin(TAU * 1.125 * t)
      bellBuf[idx] = (bellBuf[idx] ?? 0) + tri4(dt2 * hz * wow) * amp * 0.28 * expDecay(dt2, 0.35)
    }
  }

  const lpPad = createLp(780, sr)
  const lpBell = createLp(1800, sr)
  const lpAir = createLp(2400, sr)
  const n15 = createLfsr(15, 7331)
  const ph = CHORD_HZ.map((c) => c.map((_, j) => (j * 0.19) % 1))
  const out = new Float32Array(len)
  const fade = Math.min(len, Math.ceil(sr * 0.0015))
  const invSr = 1 / sr
  const halfPi = Math.PI * 0.5

  for (let i = 0; i < len; i++) {
    const t = i * invSr
    const wow = 1 + 0.0045 * Math.sin(TAU * 0.25 * t) + 0.0018 * Math.sin(TAU * 1.125 * t)
    const barPos = (t * 0.25) % 4
    const cIdx = Math.floor(barPos)
    const xf = Math.max(0, (barPos - cIdx - 0.75) * 4)

    let pad = 0
    const w0 = Math.cos(xf * halfPi)
    if (w0 > 0.001) {
      const notes = CHORD_HZ[cIdx] ?? []
      const phases = ph[cIdx] ?? []
      let sum = 0
      for (let j = 0; j < notes.length; j++) {
        const p = ((phases[j] ?? 0) + (notes[j] ?? 220) * wow * invSr) % 1
        phases[j] = p
        sum += tri4(p) * 0.65 + (j > 0 ? pulse(p, 0.25) * 0.14 : 0)
      }
      pad += (sum / notes.length) * w0
    }
    const w1 = Math.sin(xf * halfPi)
    if (w1 > 0.001) {
      const nextIdx = (cIdx + 1) & 3
      const notes = CHORD_HZ[nextIdx] ?? []
      const phases = ph[nextIdx] ?? []
      let sum = 0
      for (let j = 0; j < notes.length; j++) {
        const p = ((phases[j] ?? 0) + (notes[j] ?? 220) * wow * invSr) % 1
        phases[j] = p
        sum += tri4(p) * 0.65 + (j > 0 ? pulse(p, 0.25) * 0.14 : 0)
      }
      pad += (sum / notes.length) * w1
    }

    let sample = bitcrush(lpPad(pad) * 0.78 + lpBell(bellBuf[i] ?? 0) * 0.65 + lpAir(n15(7500, sr)) * 0.025, 10)
    const rem = len - 1 - i
    if (rem < fade) sample *= rem / fade
    out[i] = clamp(sample, -1, 1)
  }

  return crossfadePcm(out, sr, 0.08)
}
