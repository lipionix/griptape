/** One shared pointer store (CSS px). Passive listeners, read by the field each frame. */
export const pointer = {
  x: -1e4,
  y: -1e4,
  active: false,
  down: false,
  downs: [] as { x: number; y: number }[],
  ups: [] as { x: number; y: number; held: number }[],
}

let bound = false
let downAt = 0
export function bindPointer() {
  if (bound) return
  bound = true
  addEventListener(
    'pointermove',
    (e) => {
      pointer.x = e.clientX
      pointer.y = e.clientY
      pointer.active = e.pointerType === 'mouse'
    },
    { passive: true },
  )
  addEventListener(
    'pointerdown',
    (e) => {
      pointer.down = true
      downAt = performance.now()
      pointer.downs.push({ x: e.clientX, y: e.clientY })
      if (pointer.downs.length > 8) pointer.downs.shift()
    },
    { passive: true },
  )
  addEventListener(
    'pointerup',
    (e) => {
      if (!pointer.down) return
      pointer.down = false
      const held = (performance.now() - downAt) / 1000
      if (held > 0.35) {
        pointer.ups.push({ x: e.clientX, y: e.clientY, held: Math.min(held, 1.2) })
        if (pointer.ups.length > 4) pointer.ups.shift()
      }
    },
    { passive: true },
  )
  addEventListener('pointercancel', () => {
    pointer.down = false
  })
  document.documentElement.addEventListener('pointerleave', () => {
    pointer.active = false
    pointer.down = false
  })
}
