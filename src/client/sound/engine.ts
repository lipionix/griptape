/** Web Audio mixing engine (D-59): ui/fx/bed buses, CRT speaker shaper, -3 dBFS limiter, ducking, voice stealing, iOS resume. */
import { prefs } from '../../lib/prefs'
import { type BusId, CUES, type CueId, type CueSpec } from './cues'
import { clearRecipeCache, getBuffer } from './recipes'
import { clamp, dbToGain } from './synth'

export interface PlayOpts {
  param?: number | undefined
  pan?: number | undefined
  dir?: -1 | 1 | undefined
  dbOffset?: number | undefined
  force?: boolean | undefined
  touch?: boolean | undefined
}

export interface SoundEngine {
  readonly ac: AudioContext
  readonly buses: Record<BusId, GainNode>
  readonly analyser: AnalyserNode
  readonly animOk: () => boolean
  play: (id: CueId, opts?: PlayOpts) => void
  setPokeBed: (fn: () => void) => void
  close: () => void
}

function makeSoftClipCurve(): Float32Array<ArrayBuffer> {
  const n = 256
  const curve = new Float32Array(new ArrayBuffer(n * 4))
  const k = 1.15
  const norm = Math.tanh(k)
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / (n - 1) - 1
    curve[i] = Math.tanh(x * k) / norm
  }
  return curve
}

export function createEngine(): SoundEngine {
  const ac = new AudioContext()
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
  const animOk = () => prefs.fxOn() && !reducedMotion && document.documentElement.dataset.tier !== 'static'

  // Buses: ui / fx / bed -> master -> CRT speaker shaper -> -3 dBFS limiter -> analyser -> destination
  const master = ac.createGain()
  master.gain.value = 1

  const hpf = ac.createBiquadFilter()
  hpf.type = 'highpass'
  hpf.frequency.value = 100

  const lpf = ac.createBiquadFilter()
  lpf.type = 'lowpass'
  lpf.frequency.value = 8500

  const shaper = ac.createWaveShaper()
  shaper.curve = makeSoftClipCurve()

  const limiter = ac.createDynamicsCompressor()
  limiter.threshold.value = -6
  limiter.knee.value = 6
  limiter.ratio.value = 12
  limiter.attack.value = 0.003
  limiter.release.value = 0.12

  const analyser = ac.createAnalyser()
  analyser.fftSize = 256

  master.connect(hpf)
  hpf.connect(lpf)
  lpf.connect(shaper)
  shaper.connect(limiter)
  limiter.connect(analyser)
  analyser.connect(ac.destination)

  const makeBus = () => {
    const g = ac.createGain()
    g.gain.value = 1
    g.connect(master)
    return g
  }
  const buses: Record<BusId, GainNode> = { ui: makeBus(), fx: makeBus(), bed: makeBus() }

  let closed = false
  let pokeBed = () => {}
  const lastAt = new Map<CueId, number>()
  const lastVar = new Map<CueId, number>()
  const active = new Map<CueId, AudioBufferSourceNode[]>()

  const resumeIfNeeded = () => {
    if (closed || document.hidden) return
    if (ac.state === 'suspended' || (ac.state as string) === 'interrupted') void ac.resume()
  }
  const onVis = () => {
    if (closed) return
    if (document.hidden) void ac.suspend()
    else resumeIfNeeded()
  }
  document.addEventListener('visibilitychange', onVis)
  addEventListener('pointerdown', resumeIfNeeded, { passive: true })
  addEventListener('keydown', resumeIfNeeded, { passive: true })

  const duck = (id: CueId) => {
    const now = ac.currentTime
    const uiG = buses.ui.gain
    const bedG = buses.bed.gain
    uiG.cancelScheduledValues(now)
    uiG.setTargetAtTime(dbToGain(-9), now, 0.01)
    uiG.setTargetAtTime(1, now + 0.08, 0.09)
    bedG.cancelScheduledValues(now)
    if (id === 'power.off') {
      bedG.setTargetAtTime(0, now, 0.14)
    } else if (id === 'power.on') {
      bedG.setTargetAtTime(1, now + 0.2, 0.35)
    } else {
      bedG.setTargetAtTime(dbToGain(-9), now, 0.01)
      bedG.setTargetAtTime(1, now + 0.08, 0.09)
    }
  }

  const play = (id: CueId, opts: PlayOpts = {}) => {
    if (closed) return
    const spec: CueSpec | undefined = CUES[id]
    if (!spec || spec.live) return
    if (document.hidden && !opts.force) return
    if (spec.animOnly && !opts.force && !animOk()) return
    if (spec.noTouch && opts.touch) return

    const nowMs = performance.now()
    if (!opts.force && spec.limitMs > 0 && nowMs - (lastAt.get(id) ?? -1e9) < spec.limitMs) return
    lastAt.set(id, nowMs)
    resumeIfNeeded()

    // Round-robin variant (never same twice in a row when variants > 1)
    const prev = lastVar.get(id) ?? -1
    let v = Math.floor(Math.random() * spec.variants)
    if (spec.variants > 1 && v === prev) v = (v + 1) % spec.variants
    lastVar.set(id, v)

    const buf = getBuffer(ac, id, v, opts.param ?? 0)
    const src = ac.createBufferSource()
    src.buffer = buf
    const detune = (Math.random() * 2 - 1) * spec.detune + (opts.dir ? opts.dir * 60 : 0)
    if (detune) src.detune.value = detune

    const g = ac.createGain()
    const jitter = (Math.random() * 2 - 1) * 1.5
    g.gain.value = dbToGain(spec.db + (opts.dbOffset ?? 0) + jitter)

    const bus = buses[spec.bus]
    if (opts.pan && typeof ac.createStereoPanner === 'function') {
      const panner = ac.createStereoPanner()
      panner.pan.value = clamp(opts.pan, -0.22, 0.22)
      src.connect(g)
      g.connect(panner)
      panner.connect(bus)
    } else {
      src.connect(g)
      g.connect(bus)
    }

    // Voice cap: steal oldest
    let list = active.get(id)
    if (!list) {
      list = []
      active.set(id, list)
    }
    while (list.length >= spec.voices) {
      const old = list.shift()
      try {
        old?.stop()
      } catch {
        /* already stopped */
      }
    }
    list.push(src)
    src.onended = () => {
      const idx = list?.indexOf(src) ?? -1
      if (idx >= 0) list?.splice(idx, 1)
    }

    if (spec.duck) duck(id)
    if (spec.pokeBed && animOk()) pokeBed()
    src.start()
  }

  const close = () => {
    if (closed) return
    document.removeEventListener('visibilitychange', onVis)
    removeEventListener('pointerdown', resumeIfNeeded)
    removeEventListener('keydown', resumeIfNeeded)
    play('ui.toggle.off', { force: true })
    closed = true
    const t = ac.currentTime
    master.gain.setValueAtTime(master.gain.value, t + 0.08)
    master.gain.linearRampToValueAtTime(0, t + 0.11)
    setTimeout(() => {
      clearRecipeCache()
      void ac.close()
    }, 135)
  }

  return {
    ac,
    buses,
    analyser,
    animOk,
    play,
    setPokeBed: (fn) => {
      pokeBed = fn
    },
    close,
  }
}
