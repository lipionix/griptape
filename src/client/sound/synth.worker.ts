/** Dedicated Web Worker for off-main-thread PCM synthesis (ambient + CH-05 vinyl tracks). */
import { synthAmbientPcm } from './ambient'
import type { VinylTuple } from './tracks'
import { synthVinylPcm } from './vinyl-render'

export type SynthReq =
  | { id: number; kind: 'ambient'; sr: number }
  | { id: number; kind: 'vinyl'; spec: VinylTuple; sr: number }

export type SynthRes = { id: number; pcm: Float32Array }

self.addEventListener('message', (e: MessageEvent<SynthReq>) => {
  const req = e.data
  const pcm = req.kind === 'ambient' ? synthAmbientPcm(req.sr) : synthVinylPcm(req.spec, req.sr)
  self.postMessage({ id: req.id, pcm } satisfies SynthRes, { transfer: [pcm.buffer] })
})
