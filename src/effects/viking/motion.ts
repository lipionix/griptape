export const physics = {
  GRAVITY: 1450,
  BOUNCE: 0.42,
  WALL_BOUNCE: 0.55,
  FRICTION: 0.8,
  AIR_DRAG: 0.994,
  MAX_THROW: 1250,
  WALK_SPEED: 48,
}

export type VikingPose = 'idle' | 'walk1' | 'walk2' | 'drag' | 'hop' | 'fall' | 'tumble' | 'land' | 'bonk'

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
