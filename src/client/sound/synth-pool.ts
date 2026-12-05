/** Async Web Worker client for off-main-thread PCM synthesis (zero-copy Float32Array transfer, fallback safe). */
import { synthAmbientPcm } from './ambient'
import type { SynthReq, SynthRes } from './synth.worker'
import type { VinylTuple } from './tracks'
import { synthVinylPcm } from './vinyl-render'

/** 22.05 kHz Nyquist (11 kHz) is well above our 2.2 kHz low-pass + 9-bit bitcrush; cuts PCM size & CPU >2x. */
const SYNTH_SR = 22050

interface Pending {
  resolve: (pcm: Float32Array | undefined) => void
  signal?: AbortSignal | undefined
}

let worker: Worker | null = null
let workerBroken = false
let nextId = 1
const pending = new Map<number, Pending>()

function ensureWorker(): Worker | null {
  if (workerBroken || typeof Worker === 'undefined') return null
  if (worker) return worker
  try {
    const w = new Worker(new URL('./synth.worker.ts', import.meta.url), { type: 'module' })
    w.addEventListener('message', (e: MessageEvent<SynthRes>) => {
      const p = pending.get(e.data.id)
      if (!p) return
      pending.delete(e.data.id)
      p.resolve(p.signal?.aborted ? undefined : e.data.pcm)
    })
    w.addEventListener('error', () => {
      workerBroken = true
      disposeSynthWorker()
    })
    worker = w
    return w
  } catch {
    workerBroken = true
    return null
  }
}

function toAudioBuffer(ac: BaseAudioContext, pcm: Float32Array, sr: number): AudioBuffer {
  const buf = ac.createBuffer(1, pcm.length, sr)
  buf.getChannelData(0).set(pcm)
  return buf
}

function run(req: SynthReq, signal?: AbortSignal): Promise<Float32Array | undefined> {
  if (signal?.aborted) return Promise.resolve(undefined)
  const w = ensureWorker()
  if (!w) {
    const pcm = req.kind === 'ambient' ? synthAmbientPcm(req.sr) : synthVinylPcm(req.spec, req.sr)
    return Promise.resolve(signal?.aborted ? undefined : pcm)
  }
  return new Promise<Float32Array | undefined>((resolve) => {
    const id = req.id
    pending.set(id, { resolve, signal })
    const onAbort = () => {
      if (!pending.delete(id)) return
      resolve(undefined)
    }
    signal?.addEventListener('abort', onAbort, { once: true })
    w.postMessage(req)
  })
}

export async function renderVinylTrack(
  ac: BaseAudioContext,
  spec: VinylTuple,
  signal: AbortSignal,
): Promise<AudioBuffer | undefined> {
  const sr = Math.min(SYNTH_SR, ac.sampleRate)
  const pcm = await run({ id: nextId++, kind: 'vinyl', spec, sr }, signal)
  return pcm && !signal.aborted ? toAudioBuffer(ac, pcm, sr) : undefined
}

export async function renderAmbientTrack(ac: BaseAudioContext, signal: AbortSignal): Promise<AudioBuffer | undefined> {
  const sr = Math.min(SYNTH_SR, ac.sampleRate)
  const pcm = await run({ id: nextId++, kind: 'ambient', sr }, signal)
  return pcm && !signal.aborted ? toAudioBuffer(ac, pcm, sr) : undefined
}

export function disposeSynthWorker() {
  for (const p of pending.values()) p.resolve(undefined)
  pending.clear()
  worker?.terminate()
  worker = null
}
