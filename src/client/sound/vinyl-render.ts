/** Pure off-thread-safe CH-05 vinyl PCM synthesizer (inverted note spans, zero DOM). */
import { bitcrush, createLfsr, createLp, crossfadePcm, expDecay, midiHz, pulse, TAU, tri4 } from './synth'
import type { VinylTuple } from './tracks'

const PERCS = ['k.h.s.h.k.k.s.h.', 'k...s.h.k...s..h'] as const

const dec = (s: string, step: number) =>
  Array.from({ length: s.length >> 1 }, (_, k) => {
    const u = (i: number) => {
      const c = s.charCodeAt(i)
      return c - 48 - (c > 92 ? 1 : 0)
    }
    const a = u(k * 2)
    return [(a & 31) * step, midiHz(28 + u(k * 2 + 1)), (1 + (a >> 5)) * step] as const
  })

const env = (dt: number, d: number, a: number, r: number, k: number) =>
  (dt < a ? dt / a : 1) * expDecay(dt > d ? dt - d : dt, dt > d ? r : Math.max(0.22, d * k))

export function synthVinylPcm([bpm, dIdx, pIdx, lStr, bStr]: VinylTuple, sampleRate: number): Float32Array {
  const step = 30 / bpm
  const dur = 32 * step
  const len = Math.max(1, Math.ceil(dur * sampleRate))
  const duty = (0.125 * (1 << dIdx)) as 0.125 | 0.25 | 0.5
  const perc = PERCS[pIdx]
  const leads = dec(lStr, step)
  const basses = dec(bStr, step)
  const invSr = 1 / sampleRate

  // Precompute vinyl wow curve once (1 sine per sample instead of per note)
  const wow = new Float32Array(len)
  for (let i = 0; i < len; i++) wow[i] = 1 + 0.003 * Math.sin(TAU * 0.55 * i * invSr)

  const leadBuf = new Float32Array(len)
  const bassBuf = new Float32Array(len)

  // Inverted loop: iterate only active note spans instead of scanning all notes for every sample
  for (const [s, hz, d] of leads) {
    const i0 = Math.floor(s * sampleRate)
    const span = Math.min(len, Math.ceil((d + 0.25) * sampleRate))
    for (let k = 0; k < span; k++) {
      const idx = (i0 + k) % len
      const dt = k * invSr
      const f = hz * (wow[idx] ?? 1)
      leadBuf[idx] =
        (leadBuf[idx] ?? 0) + (pulse(dt * f, duty) * 0.56 + tri4(dt * f) * 0.22) * env(dt, d, 0.008, 0.075, 0.85)
    }
    const iEcho = Math.floor((s + step * 1.5) * sampleRate)
    const echoSpan = Math.min(len, Math.ceil((d + 0.14) * sampleRate))
    for (let k = 0; k < echoSpan; k++) {
      const idx = (iEcho + k) % len
      const dt2 = k * invSr
      const f = hz * (wow[idx] ?? 1)
      leadBuf[idx] =
        (leadBuf[idx] ?? 0) + pulse(dt2 * f, duty) * 0.16 * (dt2 < 0.01 ? dt2 / 0.01 : 1) * expDecay(dt2, 0.14)
    }
  }

  for (const [s, hz, d] of basses) {
    const i0 = Math.floor(s * sampleRate)
    const span = Math.min(len, Math.ceil((d + 0.06) * sampleRate))
    for (let k = 0; k < span; k++) {
      const idx = (i0 + k) % len
      const dt = k * invSr
      const fw = hz * (wow[idx] ?? 1)
      bassBuf[idx] =
        (bassBuf[idx] ?? 0) + (tri4(dt * fw) * 0.65 + tri4(dt * fw * 1.5) * 0.16) * env(dt, d, 0.006, 0.024, 1.25)
    }
  }

  const lpL = createLp(2200 - dIdx * 300, sampleRate)
  const lpB = createLp(440, sampleRate)
  const n15 = createLfsr(15, 3133 + bpm)
  const samples = new Float32Array(len)
  const fade = Math.min(len, Math.ceil(sampleRate * 0.0015))

  for (let i = 0; i < len; i++) {
    const t = i * invSr
    const si = Math.floor(t / step) & 31
    const st = t - si * step
    const p = perc[si & 15]
    const dr =
      p === 'k' && st < 0.085
        ? tri4(st * (128 * expDecay(st, 0.024) + 46)) * 0.5 * expDecay(st, 0.04)
        : p === 's' && st < 0.08
          ? (n15(8200, sampleRate) * 0.28 + tri4(st * 185) * 0.15) * expDecay(st, 0.03)
          : p === 'h' && st < 0.028
            ? n15(13000, sampleRate) * 0.1 * expDecay(st, 0.01)
            : 0
    let sample = bitcrush(
      lpL(leadBuf[i] ?? 0) * 0.6 + lpB(bassBuf[i] ?? 0) * 0.72 + dr * 0.38 + n15(3800, sampleRate) * 0.012,
      9,
    )
    const remaining = len - 1 - i
    if (remaining < fade) sample *= remaining / fade
    samples[i] = sample
  }

  return crossfadePcm(samples, sampleRate, 0.035)
}
