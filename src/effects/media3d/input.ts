/** Carousel drag, click-to-center, hover tilt, and wheel input for media3d. */
import { bindShelfActions, clamp, clipFor, type ShelfState } from './state'

export { clipFor, type ShelfState }

/** Bind drag-to-scrub, click left/right to focus, click center to inspect/open, and hover tilt. */
export function bindCarousel(
  s: ShelfState,
  tilt: boolean,
  signal: AbortSignal,
  markDirty: () => void,
  onGlitch: () => void,
  onPick: (x: number, y: number) => number,
) {
  let lastX = 0
  let moved = 0
  let lastDragSlot = 0
  const { emitShelf, syncOpen, setIdx } = bindShelfActions(s, signal, markDirty, onGlitch)

  s.stage.addEventListener(
    'pointerdown',
    (e) => {
      s.dragging = true
      lastX = e.clientX
      moved = 0
      lastDragSlot = Math.round(s.pos)
      s.stage.setPointerCapture(e.pointerId)
      markDirty()
    },
    { signal },
  )

  s.stage.addEventListener(
    'pointermove',
    (e) => {
      if (s.dragging) {
        const dx = e.clientX - lastX
        lastX = e.clientX
        moved += Math.abs(dx)
        const span = Math.max(160, s.stage.clientWidth * 0.22)
        s.pos -= dx / span
        s.vel = (-dx / span) * 18
        const slot = Math.round(s.pos)
        if (slot !== lastDragSlot) {
          lastDragSlot = slot
          emitShelf('drag', undefined, e.clientX)
        }
        markDirty()
      } else if (tilt) {
        const b = s.stage.getBoundingClientRect()
        if (b.width > 0 && b.height > 0) {
          s.goalTx = clamp(((e.clientX - b.left) / b.width) * 2 - 1, -1, 1)
          s.goalTy = clamp(((e.clientY - b.top) / b.height) * 2 - 1, -1, 1)
          markDirty()
        }
      }
    },
    { signal, passive: true },
  )

  const finish = (e: PointerEvent) => {
    if (!s.dragging) return
    s.dragging = false
    if (moved < 8) {
      const picked = onPick(e.clientX, e.clientY)
      const n = s.models.length
      if (picked >= 0 && n) {
        const curMod = ((Math.round(s.target) % n) + n) % n
        if (picked !== curMod) {
          let delta = picked - curMod
          if (delta > n / 2) delta -= n
          if (delta < -n / 2) delta += n
          setIdx(s.target + delta, e.clientX)
        } else if (s.open && s.kind === 'book') {
          const pages = s.models[curMod]?.bookPages
          if (pages && pages.spreadCount > 1) {
            const b = s.stage.getBoundingClientRect()
            const dir: -1 | 1 = e.clientX < b.left + b.width * 0.5 ? -1 : 1
            pages.startFlip(dir)
            s.flipT = 0.001
            s.flipDir = dir
            onGlitch()
            emitShelf('step', dir, e.clientX)
          } else {
            syncOpen(false, true, e.clientX)
          }
        } else {
          syncOpen(!s.open, true, e.clientX)
        }
      } else if (s.open && s.kind === 'book') {
        syncOpen(false, true, e.clientX)
      }
    } else {
      setIdx(s.pos + s.vel * 0.06, e.clientX)
    }
    if (s.stage.hasPointerCapture(e.pointerId)) s.stage.releasePointerCapture(e.pointerId)
    markDirty()
  }

  s.stage.addEventListener('pointerup', finish, { signal })
  s.stage.addEventListener('pointercancel', finish, { signal })
  s.stage.addEventListener(
    'pointerleave',
    () => {
      s.goalTx = s.goalTy = 0
      markDirty()
    },
    { signal, passive: true },
  )

  // Mouse wheel over the 3D stage cycles shelf items (vinyl / VHS / books) smoothly
  let wheelAcc = 0
  let lastWheelAt = 0
  let lastStepAt = 0
  s.stage.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey || e.metaKey) return
      if (s.open && s.kind === 'book') return
      const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX
      if (delta === 0) return
      e.preventDefault()
      e.stopPropagation()
      const now = performance.now()
      if (now - lastWheelAt > 240) wheelAcc = 0
      lastWheelAt = now
      wheelAcc += delta
      if (Math.abs(wheelAcc) >= 28 && now - lastStepAt > 120) {
        setIdx(s.target + (wheelAcc > 0 ? 1 : -1), e.clientX)
        wheelAcc = 0
        lastStepAt = now
      }
    },
    { signal, passive: false },
  )
}
