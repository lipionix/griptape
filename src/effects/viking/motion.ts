export const physics = {
  GRAVITY: 1450,
  BOUNCE: 0.42,
  WALL_BOUNCE: 0.55,
  FRICTION: 0.8,
  AIR_DRAG: 0.994,
  MAX_THROW: 2400,
  EXPLODE_THROW: 1500,
  EXPLODE_SPEED: 1450,
  EXPLODE_NORMAL: 850,
  WALK_SPEED: 48,
  GRID_PX: 4,
  RENDER_FPS: 12,
  RESPAWN_DELAY: 1.6,
}

export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))
export const snap = (v: number) => Math.round(v / physics.GRID_PX) * physics.GRID_PX

export type VikingPose = 'idle' | 'walk1' | 'walk2' | 'drag' | 'hop' | 'fall' | 'tumble' | 'land' | 'bonk'

export interface VikingBody {
  x: number
  y: number
  vx: number
  vy: number
  angle: number
  vAngle: number
  dir: number
  grounded: boolean
  armed: boolean
  patrolTimer: number
  patrolDir: number
}

export type StepOutcome = { kind: 'none' } | { kind: 'explode'; nx: number; ny: number }

export function createPoseState() {
  let reaction: 'land' | 'bonk' | '' = ''
  let reactionTime = 0
  let clock = 0

  return {
    clear() {
      reaction = ''
      reactionTime = 0
    },
    react(pose: 'land' | 'bonk', duration: number) {
      reaction = pose
      reactionTime = duration
    },
    advance(dt: number) {
      clock += dt
      reactionTime = Math.max(0, reactionTime - dt)
      if (reactionTime === 0) reaction = ''
    },
    choose(grounded: boolean, vAngle: number, vy: number, walking: boolean): VikingPose {
      if (reactionTime > 0) return reaction || 'idle'
      if (!grounded) return Math.abs(vAngle) > 150 ? 'tumble' : vy < -110 ? 'hop' : 'fall'
      if (walking) return Math.floor(clock * 8) % 2 === 0 ? 'walk1' : 'walk2'
      return 'idle'
    },
  }
}

export function stepMotion(
  b: VikingBody,
  dt: number,
  aw: number,
  ah: number,
  w: number,
  h: number,
  onEvent: (ev: 'bonk' | 'bounce' | 'land') => void,
  lowG = false,
): StepOutcome {
  const floor = Math.max(0, ah - h)
  const maxX = Math.max(0, aw - w)
  const grav = lowG ? physics.GRAVITY * 0.34 : physics.GRAVITY
  const wallB = lowG ? 0.72 : physics.WALL_BOUNCE
  const floorB = lowG ? 0.62 : physics.BOUNCE
  const canExplode = (normal: number) =>
    b.armed && normal >= physics.EXPLODE_NORMAL && Math.hypot(b.vx, b.vy) >= physics.EXPLODE_SPEED

  if (!b.grounded) {
    b.vy += grav * dt
    b.vx *= physics.AIR_DRAG
    b.x += b.vx * dt
    b.y += b.vy * dt
    b.angle += b.vAngle * dt

    if (b.x < 0 || b.x > maxX) {
      const hitLeft = b.x < 0
      b.x = hitLeft ? 0 : maxX
      if (canExplode(Math.abs(b.vx))) return { kind: 'explode', nx: hitLeft ? 1 : -1, ny: 0 }
      if (Math.abs(b.vx) > 90) onEvent('bonk')
      b.vx = (hitLeft ? 1 : -1) * Math.abs(b.vx) * wallB
      b.vAngle = -b.vAngle * 0.6
      b.dir = hitLeft ? 1 : -1
    }

    if (b.y < 0) {
      b.y = 0
      if (canExplode(Math.abs(b.vy))) return { kind: 'explode', nx: 0, ny: 1 }
      if (Math.abs(b.vy) > 90) onEvent('bonk')
      b.vy = Math.abs(b.vy) * floorB
    }

    if (b.y >= floor) {
      b.y = floor
      if (canExplode(Math.abs(b.vy))) return { kind: 'explode', nx: 0, ny: -1 }
      onEvent('land')
      b.armed = false
      if (Math.abs(b.vy) > 130) {
        onEvent('bounce')
        b.vy = -b.vy * floorB
        b.vx *= physics.FRICTION
        b.vAngle *= 0.45
      } else {
        b.vy = b.vAngle = 0
        b.grounded = true
      }
    }
    return { kind: 'none' }
  }

  if (Math.abs(b.vx) > 6 && b.patrolDir === 0) {
    b.vx *= 0.08 ** dt
    b.x = clamp(b.x + b.vx * dt, 0, maxX)
    if (b.x <= 0 || b.x >= maxX) b.vx = 0
  } else if (b.patrolDir === 0) {
    b.vx = 0
  }

  b.angle *= 0.001 ** dt
  if (Math.abs(b.angle) < 0.4) b.angle = 0

  if (Math.abs(b.vx) < 8) {
    b.patrolTimer -= dt
    if (b.patrolTimer <= 0) {
      b.patrolDir = b.patrolDir === 0 ? (b.x < aw * 0.25 ? 1 : b.x > aw * 0.7 ? -1 : Math.random() < 0.5 ? 1 : -1) : 0
      if (b.patrolDir !== 0) b.dir = b.patrolDir
      b.patrolTimer = (b.patrolDir !== 0 ? 1.2 : 1.5) + Math.random() * 2
    }
  }

  if (b.patrolDir !== 0) {
    b.x += b.patrolDir * physics.WALK_SPEED * dt
    if (b.x <= 0 || b.x >= maxX) {
      b.x = b.x <= 0 ? 0 : maxX
      b.patrolDir = b.dir = b.x <= 0 ? 1 : -1
    }
  }

  return { kind: 'none' }
}
