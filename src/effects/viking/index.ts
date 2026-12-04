/** Interactive 2D physics for the miniature 8-bit Viking in CH-09 (Future). Uses shared ticker (no own rAF). */
import type { Effect } from '../types'
import { createPoseState, physics, type VikingPose } from './motion'

export default function viking(): Effect {
  let stopTick: (() => void) | undefined
  let cleanup: (() => void) | undefined
  let paused = false

  return {
    mount(root, ctx) {
      const arena = root.querySelector<HTMLElement>('[data-viking-arena]')
      const el = root.querySelector<HTMLElement>('[data-viking]')
      if (!arena || !el || ctx.reducedMotion) return

      el.dataset.live = 'true'

      let aw = Math.max(arena.clientWidth, 120)
      let ah = Math.max(arena.clientHeight, 120)
      let w = el.offsetWidth || 56
      let h = el.offsetHeight || 56

      let x = Math.min(Math.max(aw * 0.22, 0), Math.max(0, aw - w))
      let y = Math.max(0, ah - h)
      let vx = 0
      let vy = 0
      let angle = 0
      let vAngle = 0
      let dir = 1
      let grounded = true

      let grabbing = false
      let grabId = -1
      let grabOx = w * 0.5
      let grabOy = h * 0.5
      let lastPx = 0
      let lastPy = 0
      let lastPt = 0
      let throwVx = 0
      let throwVy = 0

      // Gentle autonomous patrol state
      let patrolTimer = 1.4
      let patrolDir = 0
      const poses = createPoseState()

      const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))
      const emit = (action: 'grab' | 'throw' | 'hop' | 'bounce' | 'bonk') => {
        const pan = clamp(((x + w * 0.5) / Math.max(1, aw) - 0.5) * 0.44, -0.22, 0.22)
        dispatchEvent(new CustomEvent('tv:viking', { detail: { action, pan } }))
      }

      const syncSize = () => {
        aw = Math.max(arena.clientWidth, w)
        ah = Math.max(arena.clientHeight, h)
        w = el.offsetWidth || 56
        h = el.offsetHeight || 56
        x = clamp(x, 0, Math.max(0, aw - w))
        y = clamp(y, 0, Math.max(0, ah - h))
      }

      const paint = (pose: VikingPose) => {
        el.dataset.pose = pose
        el.dataset.dir = String(dir)
        const pixelAngle = Math.round(angle / 90) * 90
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${pixelAngle}deg)`
      }

      const hop = () => {
        if (grabbing) return
        vy = -520
        vx = (dir || 1) * 140
        vAngle = (dir || 1) * 90
        grounded = false
        patrolDir = 0
        poses.clear()
        emit('hop')
      }

      const onDown = (e: PointerEvent) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return
        e.preventDefault()
        e.stopPropagation()
        syncSize()
        const ar = arena.getBoundingClientRect()
        const er = el.getBoundingClientRect()
        grabbing = true
        grabId = e.pointerId
        grabOx = clamp(e.clientX - er.left, 8, w - 8)
        grabOy = clamp(e.clientY - er.top, 8, h - 8)
        lastPx = e.clientX - ar.left
        lastPy = e.clientY - ar.top
        lastPt = performance.now()
        throwVx = 0
        throwVy = 0
        vx = 0
        vy = 0
        vAngle = 0
        grounded = false
        patrolDir = 0
        poses.clear()
        el.dataset.grabbed = 'true'
        el.setPointerCapture(e.pointerId)
        emit('grab')
        paint('drag')
      }

      const onMove = (e: PointerEvent) => {
        if (!grabbing || e.pointerId !== grabId) return
        const ar = arena.getBoundingClientRect()
        const px = e.clientX - ar.left
        const py = e.clientY - ar.top
        const now = performance.now()
        const dt = Math.max((now - lastPt) / 1000, 0.004)
        const instVx = (px - lastPx) / dt
        const instVy = (py - lastPy) / dt
        throwVx = throwVx * 0.45 + instVx * 0.55
        throwVy = throwVy * 0.45 + instVy * 0.55
        if (Math.abs(instVx) > 25) dir = instVx > 0 ? 1 : -1
        x = clamp(px - grabOx, 0, Math.max(0, aw - w))
        y = clamp(py - grabOy, 0, Math.max(0, ah - h))
        angle = clamp(throwVx * 0.032 - throwVy * 0.012, -32, 32)
        lastPx = px
        lastPy = py
        lastPt = now
        paint('drag')
      }

      const release = (e: PointerEvent, cancelled = false) => {
        if (!grabbing || e.pointerId !== grabId) return
        grabbing = false
        grabId = -1
        delete el.dataset.grabbed
        if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId)
        // Zero out stale throw velocity if pointer paused before release
        const stale = performance.now() - lastPt > 90
        vx = cancelled || stale ? 0 : clamp(throwVx, -physics.MAX_THROW, physics.MAX_THROW)
        vy = cancelled || stale ? 0 : clamp(throwVy, -physics.MAX_THROW, physics.MAX_THROW)
        vAngle = cancelled ? 0 : clamp(vx * 0.22, -260, 260)
        if (cancelled || stale) angle = 0
        if (!cancelled && Math.hypot(vx, vy) > 120) emit('throw')
        patrolTimer = 1.6
      }

      const onKey = (e: KeyboardEvent) => {
        if (e.key !== ' ' && e.key !== 'Enter') return
        e.preventDefault()
        if (!e.repeat) hop()
      }
      const onCancel = (e: PointerEvent) => release(e, true)

      const ro = new ResizeObserver(syncSize)
      ro.observe(arena)
      el.addEventListener('pointerdown', onDown)
      el.addEventListener('pointermove', onMove)
      el.addEventListener('pointerup', release)
      el.addEventListener('pointercancel', onCancel)
      el.addEventListener('keydown', onKey)

      paint('idle')

      stopTick = ctx.ticker.add(
        (_t, rawDt) => {
          if (paused || grabbing) return
          const dt = Math.min(rawDt, 0.04)
          const floor = Math.max(0, ah - h)
          const maxX = Math.max(0, aw - w)
          poses.advance(dt)

          if (!grounded) {
            vy += physics.GRAVITY * dt
            vx *= physics.AIR_DRAG
            x += vx * dt
            y += vy * dt
            angle += vAngle * dt

            // Walls
            if (x < 0) {
              x = 0
              if (Math.abs(vx) > 90) {
                emit('bonk')
                poses.react('bonk', 0.28)
              }
              vx = Math.abs(vx) * physics.WALL_BOUNCE
              vAngle = -vAngle * 0.6
              dir = 1
            } else if (x > maxX) {
              x = maxX
              if (Math.abs(vx) > 90) {
                emit('bonk')
                poses.react('bonk', 0.28)
              }
              vx = -Math.abs(vx) * physics.WALL_BOUNCE
              vAngle = -vAngle * 0.6
              dir = -1
            }

            // Ceiling
            if (y < 0) {
              y = 0
              if (Math.abs(vy) > 90) {
                emit('bonk')
                poses.react('bonk', 0.28)
              }
              vy = Math.abs(vy) * physics.BOUNCE
            }

            // Floor
            if (y >= floor) {
              y = floor
              poses.react('land', 0.22)
              if (Math.abs(vy) > 130) {
                emit('bounce')
                vy = -vy * physics.BOUNCE
                vx *= physics.FRICTION
                vAngle *= 0.45
              } else {
                vy = 0
                grounded = true
                vAngle = 0
              }
            }
          } else {
            // Slide to stop on floor
            if (Math.abs(vx) > 6 && patrolDir === 0) {
              vx *= 0.08 ** dt
              x = clamp(x + vx * dt, 0, maxX)
              if (x <= 0 || x >= maxX) vx = 0
            } else if (patrolDir === 0) {
              vx = 0
            }

            // Settle upright
            angle *= 0.001 ** dt
            if (Math.abs(angle) < 0.4) angle = 0

            // Cozy autonomous stroll along the horizon
            if (Math.abs(vx) < 8) {
              patrolTimer -= dt
              if (patrolTimer <= 0) {
                if (patrolDir === 0) {
                  patrolDir = x < aw * 0.25 ? 1 : x > aw * 0.7 ? -1 : Math.random() < 0.5 ? 1 : -1
                  dir = patrolDir
                  patrolTimer = 1.2 + Math.random() * 1.8
                } else {
                  patrolDir = 0
                  patrolTimer = 1.5 + Math.random() * 2.2
                }
              }
            }

            if (patrolDir !== 0) {
              x += patrolDir * physics.WALK_SPEED * dt
              if (x <= 0) {
                x = 0
                patrolDir = 1
                dir = 1
              } else if (x >= maxX) {
                x = maxX
                patrolDir = -1
                dir = -1
              }
            }
          }

          paint(poses.choose(grounded, vAngle, vy, patrolDir !== 0 || Math.abs(vx) > 18))
        },
        { fps: 60, priority: 6 },
      )

      cleanup = () => {
        ro.disconnect()
        el.removeEventListener('pointerdown', onDown)
        el.removeEventListener('pointermove', onMove)
        el.removeEventListener('pointerup', release)
        el.removeEventListener('pointercancel', onCancel)
        el.removeEventListener('keydown', onKey)
        delete el.dataset.live
        delete el.dataset.grabbed
        el.dataset.pose = 'idle'
        el.dataset.dir = '1'
        el.style.transform = ''
      }
    },
    pause() {
      paused = true
    },
    resume() {
      paused = false
    },
    destroy() {
      stopTick?.()
      stopTick = undefined
      cleanup?.()
      cleanup = undefined
    },
  }
}
