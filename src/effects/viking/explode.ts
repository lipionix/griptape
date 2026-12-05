/** 8-bit pixel debris, single-beat square burst, and stepped arena shake for CH-09 Viking (pooled DOM, zero layout thrash). */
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
  active: boolean
  lastAlpha: string
}

const COUNT = 16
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
  let pool: Debris[] | null = null
  let burstEl: HTMLDivElement | null = null
  let activeCount = 0
  let burstCx = 0
  let burstCy = 0
  let burstStep = -1
  let shakeStep = -1

  const ensurePool = () => {
    if (pool) return pool
    const frag = document.createDocumentFragment()
    pool = []
    for (let i = 0; i < COUNT; i++) {
      const el = document.createElement('div')
      const big = i % 3 === 0
      const color = PIXEL_COLORS[i % PIXEL_COLORS.length] ?? 'viking-px-ink'
      el.className = `viking-px ${big ? 'viking-px-md' : 'viking-px-sm'} ${color}`
      el.setAttribute('aria-hidden', 'true')
      el.hidden = true
      frag.appendChild(el)
      pool.push({
        el,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        size: big ? grid * 2 : grid,
        age: 0,
        life: 1,
        active: false,
        lastAlpha: '',
      })
    }
    burstEl = document.createElement('div')
    burstEl.className = 'viking-burst'
    burstEl.setAttribute('aria-hidden', 'true')
    burstEl.hidden = true
    frag.appendChild(burstEl)
    arena.appendChild(frag)
    return pool
  }

  const paintBurst = () => {
    if (!burstEl || burstStep < 0) return
    const sc = BURST_SCALES[burstStep] ?? 3.5
    const half = grid * 2
    burstEl.style.transform = `translate3d(${snap(burstCx - half)}px, ${snap(burstCy - half)}px, 0) scale(${sc})`
    burstEl.style.opacity = BURST_ALPHA[burstStep] ?? '0'
  }

  const paintParticles = () => {
    if (!pool || !activeCount) return
    for (const p of pool) {
      if (!p.active) continue
      if (p.age >= p.life) {
        p.active = false
        p.el.hidden = true
        activeCount--
        continue
      }
      const rem = 1 - p.age / p.life
      const alpha = rem > 0.66 ? '1' : rem > 0.33 ? '0.66' : '0.33'
      p.el.style.transform = `translate3d(${snap(p.x)}px, ${snap(p.y)}px, 0)`
      if (p.lastAlpha !== alpha) {
        p.lastAlpha = alpha
        p.el.style.opacity = alpha
      }
    }
  }

  const hideAll = () => {
    if (pool) {
      for (const p of pool) {
        if (p.active) {
          p.active = false
          p.el.hidden = true
        }
      }
    }
    activeCount = 0
    if (burstEl && !burstEl.hidden) burstEl.hidden = true
    burstStep = -1
    if (shakeStep !== -1) {
      arena.style.transform = ''
      shakeStep = -1
    }
  }

  const clear = (removeDom = false) => {
    hideAll()
    if (!removeDom) return
    if (pool) {
      for (const p of pool) p.el.remove()
      pool = null
    }
    burstEl?.remove()
    burstEl = null
  }

  const trigger = (cx: number, cy: number, nx: number, ny: number, aw: number, ah: number) => {
    hideAll()
    const items = ensurePool()
    activeCount = items.length
    for (let i = 0; i < items.length; i++) {
      const p = items[i]
      if (!p) continue
      const theta = (Math.PI * 2 * i) / items.length + (Math.random() - 0.5) * 0.45
      const spd = 200 + Math.random() * 440
      p.x = clamp(cx - p.size * 0.5 + (Math.random() - 0.5) * 12, 0, Math.max(0, aw - p.size))
      p.y = clamp(cy - p.size * 0.5 + (Math.random() - 0.5) * 12, 0, Math.max(0, ah - p.size))
      p.vx = Math.cos(theta) * spd + nx * (160 + Math.random() * 140)
      p.vy = Math.sin(theta) * spd + ny * (140 + Math.random() * 120) - 140
      p.age = 0
      p.life = 0.65 + Math.random() * 0.55
      p.active = true
      p.lastAlpha = ''
      p.el.hidden = false
    }
    paintParticles()

    if (burstEl) {
      burstCx = cx
      burstCy = cy
      burstStep = 0
      burstEl.hidden = false
      paintBurst()
    }

    shakeStep = 0
    const first = SHAKE_STEPS[0]
    if (first) arena.style.transform = `translate3d(${first[0]}px, ${first[1]}px, 0)`
  }

  const step = (dt: number, stepFrame: boolean, aw: number, ah: number) => {
    if (pool && activeCount > 0) {
      for (const p of pool) {
        if (!p.active) continue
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
      // Paint pixel-snapped debris smoothly every frame (no 12 fps stutter)
      paintParticles()
    }

    if (!stepFrame) return
    if (burstStep >= 0) {
      burstStep += 1
      if (burstStep >= BURST_SCALES.length) {
        if (burstEl) burstEl.hidden = true
        burstStep = -1
      } else {
        paintBurst()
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
