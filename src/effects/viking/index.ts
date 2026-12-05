/** Interactive 2D physics for the miniature 8-bit Viking in CH-09 (Future). Uses shared ticker (no own rAF). */
import type { Effect } from '../types'
import { createExplosionFx } from './explode'
import { clamp, createPoseState, physics, snap, stepMotion, type VikingBody, type VikingPose } from './motion'

type VikingAction = 'grab' | 'throw' | 'hop' | 'bounce' | 'bonk' | 'explode'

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

      const b: VikingBody = {
        x: clamp(aw * 0.22, 0, Math.max(0, aw - w)),
        y: Math.max(0, ah - h),
        vx: 0,
        vy: 0,
        angle: 0,
        vAngle: 0,
        dir: 1,
        grounded: true,
        armed: false,
        patrolTimer: 1.4,
        patrolDir: 0,
      }

      let exploded = false
      let respawnTimer = 0
      let grabbing = false
      let grabId = -1
      let grabOx = w * 0.5
      let grabOy = h * 0.5
      let lastPx = 0
      let lastPy = 0
      let lastPt = 0
      let throwVx = 0
      let throwVy = 0

      const frameStep = 1 / physics.RENDER_FPS
      let renderAcc = 0
      let forcePaint = true
      const poses = createPoseState()
      const fx = createExplosionFx(arena)

      const emit = (action: VikingAction) => {
        const pan = clamp(((b.x + w * 0.5) / Math.max(1, aw) - 0.5) * 0.44, -0.22, 0.22)
        dispatchEvent(new CustomEvent('tv:viking', { detail: { action, pan } }))
      }

      const syncSize = () => {
        aw = Math.max(arena.clientWidth, w)
        ah = Math.max(arena.clientHeight, h)
        w = el.offsetWidth || 56
        h = el.offsetHeight || 56
        b.x = clamp(b.x, 0, Math.max(0, aw - w))
        b.y = clamp(b.y, 0, Math.max(0, ah - h))
        forcePaint = true
      }

      const paint = (pose: VikingPose) => {
        el.dataset.pose = pose
        el.dataset.dir = String(b.dir)
        const qx = clamp(snap(b.x), 0, Math.max(0, aw - w))
        const qy = clamp(snap(b.y), 0, Math.max(0, ah - h))
        const pixelAngle =
          pose === 'drag' ? clamp(Math.round(b.angle / 15) * 15, -30, 30) : Math.round(b.angle / 90) * 90
        el.style.transform = `translate3d(${qx}px, ${qy}px, 0) rotate(${pixelAngle}deg)`
      }

      const triggerExplosion = (nx: number, ny: number) => {
        exploded = true
        b.armed = false
        respawnTimer = physics.RESPAWN_DELAY
        b.vx = b.vy = b.vAngle = b.angle = b.patrolDir = 0
        el.dataset.exploded = 'true'
        const pad = physics.GRID_PX * 2
        fx.trigger(
          clamp(b.x + w * 0.5, pad, Math.max(pad, aw - pad)),
          clamp(b.y + h * 0.5, pad, Math.max(pad, ah - pad)),
          nx,
          ny,
          aw,
          ah,
        )
        ctx.field()?.glitch()
        dispatchEvent(new Event('hud:spike'))
        emit('explode')
      }

      const hop = () => {
        if (grabbing || exploded) return
        b.vy = -520
        b.vx = (b.dir || 1) * 140
        b.vAngle = (b.dir || 1) * 90
        b.grounded = b.armed = false
        b.patrolDir = 0
        poses.clear()
        emit('hop')
        forcePaint = true
      }

      const onDown = (e: PointerEvent) => {
        if (exploded || (e.button !== 0 && e.pointerType === 'mouse')) return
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
        throwVx = throwVy = b.vx = b.vy = b.angle = b.vAngle = b.patrolDir = 0
        b.grounded = b.armed = false
        poses.clear()
        el.dataset.grabbed = 'true'
        el.setPointerCapture(e.pointerId)
        emit('grab')
        renderAcc = 0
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
        if (Math.abs(instVx) > 25) b.dir = instVx > 0 ? 1 : -1
        b.x = clamp(px - grabOx, 0, Math.max(0, aw - w))
        b.y = clamp(py - grabOy, 0, Math.max(0, ah - h))
        b.angle = clamp(throwVx * 0.032 - throwVy * 0.012, -30, 30)
        lastPx = px
        lastPy = py
        lastPt = now
      }

      const release = (e: PointerEvent, cancelled = false) => {
        if (!grabbing || e.pointerId !== grabId) return
        grabbing = false
        grabId = -1
        delete el.dataset.grabbed
        if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId)
        const stale = performance.now() - lastPt > 90
        b.vx = cancelled || stale ? 0 : clamp(throwVx, -physics.MAX_THROW, physics.MAX_THROW)
        b.vy = cancelled || stale ? 0 : clamp(throwVy, -physics.MAX_THROW, physics.MAX_THROW)
        b.vAngle = cancelled ? 0 : clamp(b.vx * 0.22, -260, 260)
        if (cancelled || stale) b.angle = 0
        const speed = Math.hypot(b.vx, b.vy)
        b.armed = !cancelled && !stale && speed >= physics.EXPLODE_THROW
        if (!cancelled && speed > 120) emit('throw')
        b.patrolTimer = 1.6
        forcePaint = true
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
          if (paused) return
          const dt = Math.min(rawDt, 0.04)

          renderAcc += dt
          const stepFrame = renderAcc >= frameStep
          if (stepFrame) renderAcc %= frameStep
          fx.step(dt, stepFrame, aw, ah)

          if (exploded) {
            respawnTimer -= dt
            if (respawnTimer > 0) return
            fx.clear()
            exploded = false
            delete el.dataset.exploded
            b.x = clamp(aw * 0.28, 0, Math.max(0, aw - w))
            b.y = b.vx = b.vy = b.angle = b.vAngle = b.patrolDir = 0
            b.grounded = b.armed = false
            b.patrolTimer = 1.4
            poses.clear()
            forcePaint = true
          }

          if (grabbing) {
            if (performance.now() - lastPt > 90) b.angle = 0
            if (stepFrame || forcePaint) {
              forcePaint = false
              paint('drag')
            }
            return
          }

          poses.advance(dt)
          const res = stepMotion(b, dt, aw, ah, w, h, (ev) => {
            if (ev === 'bonk') {
              emit('bonk')
              poses.react('bonk', 0.28)
            } else if (ev === 'land') {
              poses.react('land', 0.22)
            } else {
              emit('bounce')
            }
          })
          if (res.kind === 'explode') return triggerExplosion(res.nx, res.ny)

          if (stepFrame || forcePaint) {
            forcePaint = false
            paint(poses.choose(b.grounded, b.vAngle, b.vy, b.patrolDir !== 0 || Math.abs(b.vx) > 18))
          }
        },
        { fps: 60, priority: 6 },
      )

      cleanup = () => {
        fx.clear()
        ro.disconnect()
        el.removeEventListener('pointerdown', onDown)
        el.removeEventListener('pointermove', onMove)
        el.removeEventListener('pointerup', release)
        el.removeEventListener('pointercancel', onCancel)
        el.removeEventListener('keydown', onKey)
        delete el.dataset.live
        delete el.dataset.grabbed
        delete el.dataset.exploded
        el.dataset.pose = 'idle'
        el.dataset.dir = '1'
        el.style.transform = ''
        arena.style.transform = ''
      }
    },
    pause: () => {
      paused = true
    },
    resume: () => {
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
