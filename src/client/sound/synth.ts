/** Pure PCM chip synthesis primitives (D-59): pulse, 4-bit tri, 7/15-bit LFSR, 60 Hz steps, FM, filters. Zero DOM. */

export const TAU = Math.PI * 2

export const clamp = (x: number, a: number, b: number): number => Math.max(a, Math.min(b, x))

export const dbToGain = (db: number): number => 10 ** (db / 20)

export const midiHz = (m: number): number => 440 * 2 ** ((m - 69) / 12)

export const expDecay = (t: number, tau: number): number => (tau <= 0 ? 0 : Math.exp(-t / tau))

/** Selectable duty-cycle square/pulse wave (12.5%, 25%, 50% — NES/Game Boy timbre). */
export function pulse(phase: number, duty: 0.125 | 0.25 | 0.5 = 0.25): number {
  const p = phase - Math.floor(phase)
  return p < duty ? 1 : -1
}

/** 4-bit quantized triangle wave (warm odd harmonics audible on laptop/phone speakers). */
export function tri4(phase: number): number {
  return Math.round((4 * Math.abs(phase - Math.floor(phase) - 0.5) - 1) * 7.5) / 7.5
}

/** Clocked 15-bit (crisp static/paper) or 7-bit (metallic buzz/glitch/gears) LFSR noise generator. */
export function createLfsr(mode: 15 | 7, seed = 1): (hz: number, sr: number) => number {
  let reg = seed & 0x7fff || 1
  let acc = 0
  let out = 1
  const tap = mode === 7 ? 6 : 1
  return (hz: number, sr: number) => {
    acc += Math.max(1, hz) / sr
    while (acc >= 1) {
      acc -= 1
      const fb = (reg ^ (reg >> tap)) & 1
      reg = (reg >> 1) | (fb << 14)
      out = reg & 1 ? 1 : -1
    }
    return out
  }
}

/** 60 Hz chip-frame stepped sequence lookup (crisp retro arps, pitch drops, envelopes). */
export function stepEnv(t: number, steps: readonly number[], rate = 60): number {
  return steps.length ? (steps[clamp(Math.floor(t * rate), 0, steps.length - 1)] ?? 0) : 0
}

/** 2-op FM oscillator (CRT degauss coil wobble, metallic/spring thunks). */
export function fm(t: number, carrier: number, modHz: number, index: number): number {
  return Math.sin(TAU * carrier * t + index * Math.sin(TAU * modHz * t))
}

/** Quantize sample to N-bit depth. */
export function bitcrush(x: number, bits: number): number {
  const s = (1 << Math.max(1, bits - 1)) - 0.5
  return Math.round(clamp(x, -1, 1) * s) / s
}

/** Simple 1-pole lowpass filter. */
export function createLp(cutoff: number, sr: number): (x: number) => number {
  const a = 1 - Math.exp((-TAU * Math.min(cutoff, sr * 0.45)) / sr)
  let y = 0
  return (x: number) => {
    y += (x - y) * a
    return y
  }
}

/** Simple 1-pole highpass filter. */
export function createHp(cutoff: number, sr: number): (x: number) => number {
  const lp = createLp(cutoff, sr)
  return (x: number) => x - lp(x)
}

/** 2-pole biquad bandpass filter (hollow VHS clacks, woody knocks, resonant pops). */
export function createBp(center: number, q: number, sr: number): (x: number) => number {
  const w0 = (TAU * clamp(center, 40, sr * 0.42)) / sr
  const alpha = Math.sin(w0) / (2 * Math.max(0.2, q))
  const a0 = 1 + alpha
  const b0 = alpha / a0
  const a1 = (-2 * Math.cos(w0)) / a0
  const a2 = (1 - alpha) / a0
  let x1 = 0
  let x2 = 0
  let y1 = 0
  let y2 = 0
  return (x: number) => {
    const y = b0 * (x - x2) - a1 * y1 - a2 * y2
    x2 = x1
    x1 = x
    y2 = y1
    y1 = y
    return y
  }
}

/** Deterministic PRNG (Mulberry32) for repeatable micro-varied cue variants. */
export function createRng(seed: number): () => number {
  let s = seed | 0
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Render a mono PCM AudioBuffer from a per-sample generator, with a 1.5 ms anti-click tail fade. */
export function renderBuffer(
  ac: BaseAudioContext,
  dur: number,
  fn: (t: number, i: number, sr: number) => number,
): AudioBuffer {
  const sr = ac.sampleRate
  const len = Math.max(1, Math.ceil(dur * sr))
  const buf = ac.createBuffer(1, len, sr)
  const ch = buf.getChannelData(0)
  const fade = Math.min(len, Math.ceil(sr * 0.0015))
  for (let i = 0; i < len; i++) {
    let s = fn(i / sr, i, sr)
    const rem = len - 1 - i
    if (rem < fade) s *= rem / fade
    ch[i] = clamp(s, -1, 1)
  }
  return buf
}

/** Seamless loop-boundary crossfade (in-place on raw PCM). */
export function crossfadePcm(ch: Float32Array, sr: number, sec: number): Float32Array {
  const xf = Math.min(Math.floor(sr * sec), ch.length >> 2)
  for (let i = 0; i < xf; i++) ch[i] = (ch[i] ?? 0) * (i / xf) + (ch[ch.length - xf + i] ?? 0) * (1 - i / xf)
  return ch
}

/** Seamless loop-boundary crossfade (in-place). */
export function crossfadeLoop(buf: AudioBuffer, sec: number): AudioBuffer {
  crossfadePcm(buf.getChannelData(0), buf.sampleRate, sec)
  return buf
}
