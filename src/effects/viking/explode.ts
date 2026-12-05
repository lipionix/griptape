/** 8-bit pixel debris, single-beat square burst, and stepped arena shake for CH-09 Viking. */
import { clamp, physics, snap } from './motion'

interface Debris {
  el: HTMLDivElement
  x: number
  y: number
  vx: number
  vy: number
  size: number
  age: number
  life: number
}

interface Burst {
  el: HTMLDivElement
  cx: number
  cy: number
  step: number
}

const PIXEL_COLORS = ['viking-px-sig', 'viking-px-ink', 'viking-px-ink2'] as const
const SHAKE_STEPS: readonly [number, number][] = [
  [4, -4],
  [-4, 4],
  [4, 0],
]
const BURST_SCALES = [1, 2, 3.5] as const
const BURST_ALPHA = ['1', '0.66', '0.33'] as const

export function createExplosionFx(arena: HTMLElement) {
  const grid = physics.GRID_PX
  let particles: Debris[] = []
  let burst: Burst | null = null
  let shakeStep = -1

  const paintBurst = (b: Burst) => {
    const sc = BURST_SCALES[b.step] ?? 3.5
    const half = grid * 2
    b.el.style.transform = `translate3d(${snap(b.cx - half)}px, ${snap(b.cy - half)}px, 0) scale(${sc})`
    b.el.style.opacity = BURST_ALPHA[b.step] ?? '0'
  }

  const paintParticles = () => {
    let write = 0
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i]
      if (!p) continue
      if (p.age >= p.life) {
        p.el.remove()
        continue
      }
      const rem = 1 - p.age / p.life
      p.el.style.transform = `translate3d(${snap(p.x)}px, ${snap(p.y)}px, 0)`
      p.el.style.opacity = rem > 0.66 ? '1' : rem > 0.33 ? '0.66' : '0.33'
      particles[write++] = p
    }
    particles.length = write
  }

  const clear = () => {
    for (const p of particles) p.el.remove()
    particles = []
    burst?.el.remove()
    burst = null
    if (shakeStep !== -1) {
      arena.style.transform = ''
      shakeStep = -1
    }
  }

  const trigger = (cx: number, cy: number, nx: number, ny: number, aw: number, ah: number) => {
    clear()
    const count = 16
    for (let i = 0; i < count; i++) {
      const node = document.createElement('div')
      const big = i % 3 === 0
      const size = big ? grid * 2 : grid
      const color = PIXEL_COLORS[i % PIXEL_COLORS.length] ?? 'viking-px-ink'
      node.className = `viking-px ${big ? 'viking-px-md' : 'viking-px-sm'} ${color}`
      node.setAttribute('aria-hidden', 'true')
      arena.appendChild(node)

      const theta = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45
      const spd = 200 + Math.random() * 440
      particles.push({
        el: node,
        x: clamp(cx - size * 0.5 + (Math.random() - 0.5) * 12, 0, Math.max(0, aw - size)),
        y: clamp(cy - size * 0.5 + (Math.random() - 0.5) * 12, 0, Math.max(0, ah - size)),
        vx: Math.cos(theta) * spd + nx * (160 + Math.random() * 140),
        vy: Math.sin(theta) * spd + ny * (140 + Math.random() * 120) - 140,
        size,
        age: 0,
        life: 0.65 + Math.random() * 0.55,
      })
    }
    paintParticles()

    const ring = document.createElement('div')
    ring.className = 'viking-burst'
    ring.setAttribute('aria-hidden', 'true')
    arena.appendChild(ring)
    burst = { el: ring, cx, cy, step: 0 }
    paintBurst(burst)

    shakeStep = 0
    const first = SHAKE_STEPS[0]
    if (first) arena.style.transform = `translate3d(${first[0]}px, ${first[1]}px, 0)`
  }

  const step = (dt: number, stepFrame: boolean, aw: number, ah: number) => {
    for (const p of particles) {
      p.age += dt
      p.vy += physics.GRAVITY * 0.85 * dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      const pFloor = Math.max(0, ah - p.size)
      const pMaxX = Math.max(0, aw - p.size)
      if (p.x < 0) {
        p.x = 0
        p.vx = Math.abs(p.vx) * 0.5
      } else if (p.x > pMaxX) {
        p.x = pMaxX
        p.vx = -Math.abs(p.vx) * 0.5
      }
      if (p.y < 0) {
        p.y = 0
        p.vy = Math.abs(p.vy) * 0.4
      } else if (p.y >= pFloor) {
        p.y = pFloor
        p.vy = Math.abs(p.vy) > 90 ? -Math.abs(p.vy) * 0.38 : 0
        p.vx *= 0.72
      }
    }

    if (!stepFrame) return
    if (particles.length) paintParticles()
    if (burst) {
      burst.step += 1
      if (burst.step >= BURST_SCALES.length) {
        burst.el.remove()
        burst = null
      } else {
        paintBurst(burst)
      }
    }
    if (shakeStep >= 0) {
      shakeStep += 1
      const off = SHAKE_STEPS[shakeStep]
      if (off) arena.style.transform = `translate3d(${off[0]}px, ${off[1]}px, 0)`
      else {
        arena.style.transform = ''
        shakeStep = -1
      }
    }
  }

  return { trigger, step, clear }
}
