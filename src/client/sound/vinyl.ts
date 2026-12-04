/** Vinyl turntable 8-bit synthesizer & spin-up / wind-down player (CH-05). */
import type { SoundEngine } from './engine'
import { dbToGain } from './synth'
import { VINYL_TRACKS } from './tracks'
import { renderVinylTrack } from './vinyl-render'

export interface VinylPlayer {
  play: (idx: number, ifPlaying?: boolean) => void
  stop: () => void
  destroy: () => void
}

interface VinylVoice {
  idx: number
  source: AudioBufferSourceNode
  gain: GainNode
}

const ramp = (param: AudioParam, to: number, start: number, duration: number, from?: number, exponential = false) => {
  if (from === undefined) param.cancelAndHoldAtTime(start)
  else param.setValueAtTime(from, start)
  if (exponential) param.exponentialRampToValueAtTime(to, start + duration)
  else param.linearRampToValueAtTime(to, start + duration)
}

export function createVinylPlayer(engine: SoundEngine, setAmbientMuted: (muted: boolean) => void): VinylPlayer {
  const { ac, buses } = engine
  const cache = new Map<number, AudioBuffer>()
  const filter = ac.createBiquadFilter()
  filter.type = 'lowpass'
  filter.connect(buses.bed)
  let pendingIdx = -1
  let activeVoice: VinylVoice | null = null
  let pendingController: AbortController | undefined
  let destroyed = false
  const emit = () =>
    dispatchEvent(
      new CustomEvent('tv:vinyl-state', {
        detail: { idx: activeVoice?.idx ?? -1, pending: pendingIdx },
      }),
    )

  const stopNode = (n: AudioBufferSourceNode) => {
    try {
      n.stop()
    } catch {}
  }

  const cancelPending = () => {
    pendingController?.abort()
    pendingController = undefined
    pendingIdx = -1
  }

  const disconnect = (voice: VinylVoice) => {
    voice.source.disconnect()
    voice.gain.disconnect()
  }

  const fadeOut = (voice: VinylVoice, duration: number, filterDown = false) => {
    const now = ac.currentTime
    ramp(voice.source.playbackRate, 0.82, now, duration)
    if (filterDown) ramp(filter.frequency, 520, now, duration, filter.frequency.value, true)
    ramp(voice.gain.gain, 0, now, duration)
    voice.source.stop(now + duration + 0.05)
  }

  const makeVoice = (idx: number, buffer: AudioBuffer): VinylVoice => {
    const now = ac.currentTime
    const source = ac.createBufferSource()
    source.buffer = buffer
    source.loop = true

    const gain = ac.createGain()
    source.connect(gain).connect(filter)
    ramp(source.playbackRate, 1, now, 0.34, 0.78, true)
    ramp(filter.frequency, 4200, now, 0.4, 620, true)
    ramp(gain.gain, dbToGain(-15), now, 0.38, 0.0001)

    const voice = { idx, source, gain }
    source.onended = () => {
      disconnect(voice)
      if (!activeVoice && pendingIdx < 0 && !destroyed) setAmbientMuted(false)
    }
    source.start(now + 0.04)
    return voice
  }

  const play = (idx: number, ifPlaying = false) => {
    const spec = VINYL_TRACKS[idx]
    if (destroyed || !spec || (ifPlaying && !activeVoice && pendingIdx < 0)) return
    if (activeVoice?.idx === idx) {
      if (pendingIdx >= 0) {
        cancelPending()
        emit()
      }
      return
    }
    if (pendingIdx === idx) return

    pendingController?.abort()
    const controller = new AbortController()
    pendingController = controller
    pendingIdx = idx
    emit()
    if (ac.state !== 'running') void ac.resume()
    const cached = cache.get(idx)
    const rendered =
      cached !== undefined
        ? Promise.resolve(cached)
        : renderVinylTrack(ac, spec, controller.signal).then((buffer) => {
            if (buffer) cache.set(idx, buffer)
            return buffer
          })
    void rendered
      .then((buffer) => {
        if (!buffer || destroyed || controller.signal.aborted) return
        pendingController = undefined
        const previous = activeVoice
        const next = makeVoice(idx, buffer)
        activeVoice = next
        pendingIdx = -1
        setAmbientMuted(true)
        if (previous) fadeOut(previous, 0.38)
        emit()
      })
      .catch((error: unknown) => {
        if (destroyed || controller.signal.aborted) return
        pendingController = undefined
        pendingIdx = -1
        emit()
        if (!activeVoice) setAmbientMuted(false)
        console.error('Unable to render vinyl track', error)
      })
  }

  return {
    play,
    stop() {
      if (!activeVoice && pendingIdx < 0) return
      cancelPending()
      const current = activeVoice
      activeVoice = null
      if (current) fadeOut(current, 0.26, true)
      else setAmbientMuted(false)
      emit()
    },
    destroy() {
      destroyed = true
      cancelPending()
      if (activeVoice) {
        stopNode(activeVoice.source)
        disconnect(activeVoice)
        activeVoice = null
      }
      filter.disconnect()
      cache.clear()
      emit()
    },
  }
}
