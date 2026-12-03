/** Continuous live voices on the shared 30 fps ticker (D-59): tape.rewind/catch, cursor.scan, activity-only bed.room, --snd meter. */
import { ticker } from '../../lib/ticker'
import { renderAmbientLoop } from './ambient'
import type { SoundEngine } from './engine'
import { clamp, createBp, createLfsr, createLp, dbToGain, renderBuffer, tri4 } from './synth'

export function startLiveVoices(engine: SoundEngine): () => void {
  const { ac, buses, analyser, animOk } = engine
  const root = document.documentElement

  // 0. Lofi retro ambient background loop (quiet -28 dBFS on bed bus; fades in smoothly, ducks on hero cues & power-off)
  const ambSrc = ac.createBufferSource()
  ambSrc.buffer = renderAmbientLoop(ac)
  ambSrc.loop = true
  const ambGain = ac.createGain()
  ambGain.gain.setValueAtTime(0, ac.currentTime)
  ambGain.gain.setTargetAtTime(dbToGain(-28), ac.currentTime + 0.15, 0.6)
  ambSrc.connect(ambGain)
  ambGain.connect(buses.bed)
  ambSrc.start()

  // 1. bed.room: 2 s loopable band-limited 15-bit CRT breath (wakes on activity, decays after 1.5 s)
  const bedN15 = createLfsr(15, 409)
  const bedBp = createBp(720, 0.7, ac.sampleRate)
  const bedBuf = renderBuffer(ac, 2, (_t, _i, sr) => bedBp(bedN15(6000, sr)) * 0.55)
  const bedSrc = ac.createBufferSource()
  bedSrc.buffer = bedBuf
  bedSrc.loop = true
  const bedGain = ac.createGain()
  bedGain.gain.value = 0
  bedSrc.connect(bedGain)
  bedGain.connect(buses.bed)
  bedSrc.start()

  let bedTimer: number | undefined
  const pokeBed = () => {
    if (!animOk() || document.hidden) return
    const now = ac.currentTime
    bedGain.gain.cancelScheduledValues(now)
    bedGain.gain.setTargetAtTime(dbToGain(-46), now, 0.04)
    clearTimeout(bedTimer)
    bedTimer = window.setTimeout(() => {
      const t = ac.currentTime
      bedGain.gain.cancelScheduledValues(t)
      bedGain.gain.setTargetAtTime(0, t, 0.18)
    }, 1500)
  }
  engine.setPokeBed(pokeBed)

  // 2. tape.rewind: 0.4 s loopable 4-bit tri motor + 7-bit gear chatter, playbackRate tracks scroll velocity
  const rewN7 = createLfsr(7, 811)
  const rewLp = createLp(1600, ac.sampleRate)
  const rewBuf = renderBuffer(ac, 0.4, (t, _i, sr) => tri4(t * 110) * 0.55 + rewLp(rewN7(2200, sr)) * 0.35)
  const rewSrc = ac.createBufferSource()
  rewSrc.buffer = rewBuf
  rewSrc.loop = true
  const rewGain = ac.createGain()
  rewGain.gain.value = 0
  rewSrc.connect(rewGain)
  rewGain.connect(buses.bed)
  rewSrc.start()

  // 3. cursor.scan: rhythmic 8 Hz quiet oscilloscope sonar tick, pitch tracks pointer y (0..1)
  let scanActive = false
  let scanY = 0.5
  let scanAcc = 0
  const scanOsc = ac.createOscillator()
  scanOsc.type = 'square'
  scanOsc.frequency.value = 600
  const scanGain = ac.createGain()
  scanGain.gain.value = 0
  scanOsc.connect(scanGain)
  scanGain.connect(buses.bed)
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
  let wasRewinding = false
  const samples = new Uint8Array(analyser.fftSize)

  const off = ticker.add(
    (_t, dt) => {
      // Tape rewind velocity tracking
      const p = pos()
      if (dt > 0) vel += ((p - lastPos) / dt - vel) * Math.min(1, dt * 10)
      lastPos = p

      const activeAnim = animOk() && !document.hidden
      const rew = activeAnim ? clamp((Math.abs(vel) - 2500) / 6500, 0, 1) : 0
      const now = ac.currentTime
      rewSrc.playbackRate.setTargetAtTime(0.78 + rew * 1.25, now, 0.04)
      rewGain.gain.setTargetAtTime(rew * dbToGain(-26), now, 0.04)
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

      // Grain pulse: write --snd (0..1) from master analyser
      analyser.getByteTimeDomainData(samples)
      let sum = 0
      for (const b of samples) sum += ((b - 128) / 128) ** 2
      root.style.setProperty('--snd', Math.min(1, Math.sqrt(sum / samples.length) * 6).toFixed(2))
    },
    { fps: 30 },
  )

  return () => {
    off()
    clearTimeout(bedTimer)
    removeEventListener('tv:scan', onScan)
    root.style.removeProperty('--snd')
    try {
      ambSrc.stop()
      bedSrc.stop()
      rewSrc.stop()
      scanOsc.stop()
    } catch {
      /* ignore */
    }
  }
}
