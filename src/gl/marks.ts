/** Pointer marks on the field: the lamp follows the mouse (full tier), stamps ring out from taps/clicks. */
import { pointer } from '../lib/pointer'
import { MAX_STAMPS } from './shaders'

export function createMarks(cell: number, full: boolean) {
  const stamps: { x: number; y: number; t0: number }[] = []
  const lamp = { x: -1e4, y: -1e4, s: 0 }
  const stampBuf = new Float32Array(MAX_STAMPS * 4)
  function update(dt: number, time: number) {
    if (full && pointer.active) {
      lamp.x += (pointer.x / cell - lamp.x) * Math.min(1, dt * 18)
      lamp.y += (pointer.y / cell - lamp.y) * Math.min(1, dt * 18)
      lamp.s = Math.min(1, lamp.s + dt * 3)
    } else lamp.s = Math.max(0, lamp.s - dt * 2)
    if (lamp.x < -1e3 && pointer.active) {
      lamp.x = pointer.x / cell
      lamp.y = pointer.y / cell
    }
    for (const d of pointer.downs.splice(0)) {
      stamps.push({ x: d.x / cell, y: d.y / cell, t0: time })
      if (stamps.length > MAX_STAMPS) stamps.shift()
    }
    // Omarchy hold-to-charge: releasing after >= 160ms unleashes a double square shockwave
    for (const u of pointer.ups.splice(0)) {
      stamps.push({ x: u.x / cell, y: u.y / cell, t0: time })
      stamps.push({ x: u.x / cell, y: u.y / cell, t0: time - 0.12 })
      while (stamps.length > MAX_STAMPS) stamps.shift()
    }
    if (pointer.down && full) lamp.s = Math.min(1.6, lamp.s + dt * 1.4)
    stampBuf.fill(0)
    stamps.forEach((s, i) => {
      const age = time - s.t0
      if (age < 0.6) stampBuf.set([s.x, s.y, age, 1], i * 4)
    })
  }
  return { lamp, stampBuf, update }
}
