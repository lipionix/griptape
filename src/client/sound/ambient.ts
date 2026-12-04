/** Seamless 16 s procedural lofi retro ambient loop (C-maj / A-min): warm tape-warbled 4-bit chords + sparse lo-fi bells. */
import {
  bitcrush,
  createLfsr,
  createLp,
  crossfadeLoop,
  expDecay,
  midiHz,
  pulse,
  renderBuffer,
  TAU,
  tri4,
} from './synth'

// 4 dreamy 4-second chords (MIDI): Am9 -> Fmaj7 -> Cmaj7 -> G6 (in tune with site pentatonic)
const CHORDS = [
  [45, 52, 55, 59, 60],
  [41, 48, 52, 57, 60],
  [48, 52, 55, 59, 64],
  [43, 50, 55, 59, 64],
]
const BELLS: [number, number, number][] = [
  [1, 72, 0.22],
  [2.75, 76, 0.16],
  [5.25, 69, 0.2],
  [7, 72, 0.15],
  [9.5, 76, 0.22],
  [11.25, 79, 0.14],
  [13.5, 74, 0.19],
  [15, 69, 0.14],
]

export function renderAmbientLoop(ac: BaseAudioContext): AudioBuffer {
  const dur = 16
  const sr = ac.sampleRate
  const lpPad = createLp(780, sr)
  const lpBell = createLp(1800, sr)
  const lpAir = createLp(2400, sr)
  const n15 = createLfsr(15, 7331)
  const ph = CHORDS.map((c) => c.map(() => Math.random()))

  return crossfadeLoop(
    renderBuffer(ac, dur, (t, _i, rate) => {
      const wow = 1 + 0.0045 * Math.sin(TAU * 0.25 * t) + 0.0018 * Math.sin(TAU * 1.125 * t)
      const barPos = (t / 4) % 4
      const cIdx = Math.floor(barPos)
      const xf = Math.max(0, (barPos - cIdx - 0.75) * 4)

      let pad = 0
      const addChord = (idx: number, w: number) => {
        if (w <= 0.001) return
        const notes = CHORDS[idx] ?? []
        const phases = ph[idx] ?? []
        let sum = 0
        for (let j = 0; j < notes.length; j++) {
          const p = ((phases[j] ?? 0) + (midiHz(notes[j] ?? 57) * wow) / rate) % 1
          phases[j] = p
          sum += tri4(p) * 0.65 + (j > 0 ? pulse(p, 0.25) * 0.14 : 0)
        }
        pad += (sum / notes.length) * w
      }
      addChord(cIdx, Math.cos(xf * Math.PI * 0.5))
      addChord((cIdx + 1) & 3, Math.sin(xf * Math.PI * 0.5))

      let bell = 0
      for (const [start, m, amp] of BELLS) {
        const fw = midiHz(m) * wow
        const dt = (t - start + dur) % dur
        if (dt < 1.8)
          bell +=
            (tri4(dt * fw) * 0.7 + pulse(dt * fw, 0.125) * 0.2) * amp * Math.min(1, dt / 0.015) * expDecay(dt, 0.42)
        const dt2 = (t - start - 0.45 + dur * 2) % dur
        if (dt2 < 1.2) bell += tri4(dt2 * fw) * amp * 0.28 * expDecay(dt2, 0.35)
      }

      return bitcrush(lpPad(pad) * 0.78 + lpBell(bell) * 0.65 + lpAir(n15(7500, rate)) * 0.025, 10)
    }),
    0.08,
  )
}
