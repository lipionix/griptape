/** Opt-in procedural retro/8-bit + CRT sound system (D-59). Lazy-imported as './sound' from boot.ts. */
import { CUE_IDS, type CueId } from './cues'
import { createEngine, type PlayOpts } from './engine'
import { bindSoundEvents } from './events'
import { startLiveVoices } from './live'
import { disposeSynthWorker } from './synth-pool'
import { createVinylPlayer, type VinylPlayer } from './vinyl'

declare global {
  interface Window {
    __sound?: {
      list: () => CueId[]
      play: (id: CueId, opts?: PlayOpts) => void
      vinyl: VinylPlayer
    }
  }
}

export function startSound(): () => void {
  const engine = createEngine()
  const live = startLiveVoices(engine)
  const vinyl = createVinylPlayer(engine, live.setAmbientMuted)
  const stopEvents = bindSoundEvents(engine, vinyl)

  // Page-load boot gets the CRT switch-on when audio is already allowed; enabling SND later gets the POST chime
  engine.play(document.documentElement.dataset.intro ? 'tv.boot' : 'sound.on', { force: true })

  if (new URLSearchParams(location.search).has('debug')) {
    window.__sound = {
      list: () => [...CUE_IDS],
      play: (id, opts) => engine.play(id, { force: true, ...opts }),
      vinyl,
    }
  }

  return () => {
    vinyl.destroy()
    stopEvents()
    live.stop()
    disposeSynthWorker()
    delete window.__sound
    engine.close()
  }
}
