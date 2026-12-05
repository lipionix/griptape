/** Continuous live voices on the shared 30 fps ticker (D-59): async ambient bed, tape.rewind/catch, cursor.scan, bed.room. */
import { ticker } from '../../lib/ticker'
import type { SoundEngine } from './engine'
import { clamp, createBp, createLfsr, createLp, dbToGain, renderBuffer, tri4 } from './synth'
import { renderAmbientTrack } from './synth-pool'

export interface LiveVoices {
  stop: () => void
  setAmbientMuted: (muted: boolean) => void
}

export function startLiveVoices(engine: SoundEngine): LiveVoices {
  const { ac, buses, animOk } = engine
  const abort = new AbortController()

  const loopVoice = (buf: AudioBuffer) => {
    const src = ac.createBufferSource()
    src.buffer = buf
    src.loop = true
    const g = ac.createGain()
    g.gain.value = 0
    src.connect(g).connect(buses.bed)
    src.start()
    return [src, g] as const
  }

  const setTarget = (p: AudioParam, v: number, tc: number) => {
    const t = ac.currentTime
    p.cancelScheduledValues(t)
    p.setTargetAtTime(v, t, tc)
  }

  // 0. Lofi retro ambient background loop (synthesized off-thread in Web Worker; 0 ms main-thread block)
  let ambSrc: AudioBufferSourceNode | null = null
  const ambGain = ac.createGain()
  ambGain.gain.value = 0
  ambGain.connect(buses.bed)
  let ambMuted = false
  void renderAmbientTrack(ac, abort.signal).then((buf) => {
    if (!buf || abort.signal.aborted) return
    const src = ac.createBufferSource()
    src.buffer = buf
    src.loop = true
    src.connect(ambGain)
    src.start()
    ambSrc = src
    if (!ambMuted) ambGain.gain.setTargetAtTime(dbToGain(-28), ac.currentTime + 0.05, 0.5)
  })

  // 1. bed.room: 2 s loopable band-limited 15-bit CRT breath (wakes on activity, decays after 1.5 s)
  const bedN15 = createLfsr(15, 409)
  const bedBp = createBp(720, 0.7, ac.sampleRate)
  const [bedSrc, bedGain] = loopVoice(renderBuffer(ac, 2, (_t, _i, sr) => bedBp(bedN15(6000, sr)) * 0.55))

  let bedTimer: number | undefined
  const pokeBed = () => {
    if (!animOk() || document.hidden) return
    setTarget(bedGain.gain, dbToGain(-46), 0.04)
    clearTimeout(bedTimer)
    bedTimer = window.setTimeout(() => setTarget(bedGain.gain, 0, 0.18), 1500)
  }
  engine.setPokeBed(pokeBed)

  // 2. tape.rewind: 0.4 s loopable 4-bit tri motor + 7-bit gear chatter, playbackRate tracks scroll velocity
  const rewN7 = createLfsr(7, 811)
  const rewLp = createLp(1600, ac.sampleRate)
  const [rewSrc, rewGain] = loopVoice(
    renderBuffer(ac, 0.4, (t, _i, sr) => tri4(t * 110) * 0.55 + rewLp(rewN7(2200, sr)) * 0.35),
  )

  // 3. cursor.scan: rhythmic 8 Hz quiet oscilloscope sonar tick, pitch tracks pointer y (0..1)
  let scanActive = false
  let scanY = 0.5
  let scanAcc = 0
  const scanOsc = ac.createOscillator()
  scanOsc.type = 'square'
  scanOsc.frequency.value = 600
  const scanGain = ac.createGain()
  scanGain.gain.value = 0
  scanOsc.connect(scanGain).connect(buses.bed)
  scanOsc.start()

  const onScan = (e: Event) => {
    const d = (e as CustomEvent<{ active: boolean; y?: number }>).detail
    if (!d) return
    scanActive = !!d.active && animOk()
    if (typeof d.y === 'number') scanY = clamp(d.y, 0, 1)
    if (!scanActive) {
      scanGain.gain.setTargetAtTime(0, ac.currentTime, 0.01)
      scanAcc = 0
    }
  }
  addEventListener('tv:scan', onScan)

  const reel = document.getElementById('main')
  const pos = () => (reel ? reel.scrollLeft : scrollY)
  let lastPos = pos()
  let vel = 0
  let lastRew = -1
  let wasRewinding = false

  const off = ticker.add(
    (_t, dt) => {
      // Tape rewind velocity tracking
      const p = pos()
      if (dt > 0) vel += ((p - lastPos) / dt - vel) * Math.min(1, dt * 10)
      lastPos = p

      const activeAnim = animOk() && !document.hidden
      const rew = activeAnim ? clamp((Math.abs(vel) - 2500) / 6500, 0, 1) : 0
      const now = ac.currentTime
      if (rew > 0 || lastRew !== 0) {
        lastRew = rew
        rewSrc.playbackRate.setTargetAtTime(0.78 + rew * 1.25, now, 0.04)
        rewGain.gain.setTargetAtTime(rew * dbToGain(-26), now, 0.04)
      }
      if (rew > 0.15) {
        wasRewinding = true
        pokeBed()
      } else if (wasRewinding && rew < 0.02) {
        wasRewinding = false
        engine.play('tape.catch')
      }

      // Cursor hold-to-scan 8 Hz sonar pulse
      if (scanActive && activeAnim) {
        scanAcc += dt
        if (scanAcc >= 0.125) {
          scanAcc -= 0.125
          scanOsc.frequency.setValueAtTime(380 + (1 - scanY) * 720, now)
          scanGain.gain.cancelScheduledValues(now)
          scanGain.gain.setValueAtTime(dbToGain(-29), now)
          scanGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032)
        }
      }
    },
    { fps: 30 },
  )

  const setAmbientMuted = (muted: boolean) => {
    ambMuted = muted
    setTarget(ambGain.gain, muted ? 0 : dbToGain(-28), muted ? 0.14 : 0.28)
  }

  return {
    setAmbientMuted,
    stop: () => {
      abort.abort()
      off()
      clearTimeout(bedTimer)
      removeEventListener('tv:scan', onScan)
      for (const s of [ambSrc, bedSrc, rewSrc, scanOsc]) {
        if (!s) continue
        try {
          s.stop()
        } catch {}
      }
      ambGain.disconnect()
    },
  }
}
