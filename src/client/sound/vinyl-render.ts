import { bitcrush, createLfsr, createLp, crossfadeLoop, expDecay, midiHz, pulse, TAU, tri4 } from './synth'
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

export async function renderVinylTrack(
  context: AudioContext,
  [bpm, dIdx, pIdx, lStr, bStr]: VinylTuple,
  signal: AbortSignal,
): Promise<AudioBuffer | undefined> {
  const sampleRate = context.sampleRate

  const step = 30 / bpm
  const dur = 32 * step
  const len = Math.max(1, Math.ceil(dur * sampleRate))
  const duty = (0.125 * (1 << dIdx)) as 0.125 | 0.25 | 0.5
  const perc = PERCS[pIdx]
  const leads = dec(lStr, step)
  const basses = dec(bStr, step)
  const lpL = createLp(2200 - dIdx * 300, sampleRate)
  const lpB = createLp(440, sampleRate)
  const n15 = createLfsr(15, 3133 + bpm)
  const env = (dt: number, d: number, a: number, r: number, k: number) =>
    Math.min(1, dt / a) * expDecay(dt > d ? dt - d : dt, dt > d ? r : Math.max(0.22, d * k))
  const buffer = context.createBuffer(1, len, sampleRate)
  const samples = buffer.getChannelData(0)
  const fade = Math.min(len, Math.ceil(sampleRate * 0.0015))
  const yieldToMain = () => globalThis.scheduler?.yield() ?? new Promise<void>((resolve) => setTimeout(resolve, 0))

  let i = 0
  while (i < len) {
    const end = Math.min(len, i + 1024)
    for (; i < end; i++) {
      const t = i / sampleRate
      const wow = 1 + 0.003 * Math.sin(TAU * 0.55 * t)
      let lead = 0
      let bass = 0
      for (const [s, hz, d] of leads) {
        const f = hz * wow
        const dt = (t - s + dur) % dur
        if (dt < d + 0.25) lead += (pulse(dt * f, duty) * 0.56 + tri4(dt * f) * 0.22) * env(dt, d, 0.008, 0.075, 0.85)
        const dt2 = (t - s - step * 1.5 + dur * 2) % dur
        if (dt2 < d + 0.14) lead += pulse(dt2 * f, duty) * 0.16 * Math.min(1, dt2 / 0.01) * expDecay(dt2, 0.14)
      }
      for (const [s, hz, d] of basses) {
        const dt = (t - s + dur) % dur
        if (dt < d + 0.06) {
          const fw = hz * wow
          bass += (tri4(dt * fw) * 0.65 + tri4(dt * fw * 1.5) * 0.16) * env(dt, d, 0.006, 0.024, 1.25)
        }
      }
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
      let sample = bitcrush(lpL(lead) * 0.6 + lpB(bass) * 0.72 + dr * 0.38 + n15(3800, sampleRate) * 0.012, 9)
      const remaining = len - 1 - i
      if (remaining < fade) sample *= remaining / fade
      samples[i] = sample
    }

    if (signal.aborted) return undefined
    if (i < len) await yieldToMain()
  }

  return crossfadeLoop(buffer, 0.035)
}
