/** Quality governor (full tier): average frame > 20 ms for 2 s -> fps 30 -> DPR 1 -> bloom/bend off. Never touches the cell size. */

export interface Quality {
  fpsCap: number
  dpr: number
  bloom: number
  bend: number
}

export function createGovernor(full: boolean, q: Quality, on: { fps(cap: number): void; dpr(): void }) {
  let acc = 0
  let frames = 0
  let slow = 0
  const state = { fps: 0 }
  function govern(dt: number) {
    if (dt > 0.25) return // ignore tab-switch / wake stalls
    acc += dt
    frames++
    if (acc < 1) return
    state.fps = frames / acc
    const avgMs = (acc / frames) * 1000
    acc = 0
    frames = 0
    if (!full) return
    slow = avgMs > (1000 / q.fpsCap) * 1.25 && avgMs > 20 ? slow + 1 : 0
    if (slow < 2) return
    slow = 0
    if (q.fpsCap > 30) {
      q.fpsCap = 30
      on.fps(q.fpsCap)
    } else if (q.dpr > 1) {
      q.dpr = 1
      on.dpr()
    } else if (q.bloom || q.bend) {
      q.bloom = 0
      q.bend = 0
    }
  }
  return { govern, state }
}
