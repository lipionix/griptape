/** Opt-in procedural retro/8-bit + CRT sound system (D-59). Lazy-imported as './sound' from boot.ts. */
import { CUE_IDS, type CueId } from './cues'
import { createEngine, type PlayOpts } from './engine'
import { bindSoundEvents } from './events'
import { startLiveVoices } from './live'

declare global {
  interface Window {
    __sound?: {
      list: () => CueId[]
      play: (id: CueId, opts?: PlayOpts) => void
    }
  }
}

export function startSound(): () => void {
  const engine = createEngine()
  const stopLive = startLiveVoices(engine)
  const stopEvents = bindSoundEvents(engine)

  // Subtle POST confirmation chime when sound starts
  engine.play('power.on', { force: true })

  if (new URLSearchParams(location.search).has('debug')) {
    window.__sound = {
      list: () => [...CUE_IDS],
      play: (id, opts) => engine.play(id, { force: true, ...opts }),
    }
  }

  return () => {
    stopEvents()
    stopLive()
    delete window.__sound
    engine.close()
  }
}
