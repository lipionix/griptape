/** One shared pointer store (CSS px). Passive listeners, read by the field each frame. */
export const pointer = { x: -1e4, y: -1e4, active: false, downs: [] as { x: number; y: number }[] }

let bound = false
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
      pointer.downs.push({ x: e.clientX, y: e.clientY })
      if (pointer.downs.length > 8) pointer.downs.shift() // field stopped consuming (FX off): stay bounded
    },
    { passive: true },
  )
  document.documentElement.addEventListener('pointerleave', () => {
    pointer.active = false
  })
}
