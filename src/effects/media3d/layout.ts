/** Per-shelf 3D stage layout math (vinyl fan, VHS rack, 7-book showcase + open spread). */
import type { Kind, Model } from './models'

export interface ClipRect {
  l: number
  t: number
  r: number
  b: number
}

export interface StageDraw {
  kind: Kind
  models: Model[]
  rect: DOMRect
  clip: ClipRect
  pos: number
  openX: number
  tx: number
  ty: number
  d: number
  grooveRate: number
  flipT?: number
  flipDir?: number
}

const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n))
const smoothEdge = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}

export function layoutStage(s: StageDraw): { visible: Model[]; spinning: boolean } {
  const visible: Model[] = []
  let spinning = false
  const total = s.models.length
  const maxSpan = total <= 4 ? 2.02 : 3.35
  const fadeStart = total <= 4 ? 1.35 : 2.3
  for (let i = 0; i < total; i++) {
    const m = s.models[i]
    if (!m) continue
    let offIdx = (((i - s.pos) % total) + total) % total
    if (offIdx > total / 2) offIdx -= total
    const absO = Math.abs(offIdx)
    const focus = clamp(1 - absO, 0, 1)
    const sign = Math.sign(offIdx)
    let edgeScale = 1 - smoothEdge(fadeStart, maxSpan, absO)
    let x = 0
    let y = 0
    let z = 0
    let rotX = 0.04 - s.ty * 0.24 * focus
    let rotY = 0
    let rotZ = 0
    let baseScale = 1 + 0.16 * focus + 0.08 * s.openX * focus

    if (s.kind === 'vinyl') {
      edgeScale = 1 - smoothEdge(2.1, 2.85, absO)
      x = offIdx * 1.55 + sign * 0.3 * (1 - focus) - 0.16 * focus - 0.14 * s.openX * focus
      y = 0.04 * focus - absO * 0.07
      z = -absO * 0.92 + 0.8 * focus + 0.2 * s.openX * focus
      rotX = 0.03 - s.ty * 0.2 * focus
      rotY = -sign * 0.62 * (1 - focus) + s.tx * 0.3 * focus
      rotZ = -offIdx * 0.03
      baseScale = 1.0 + 0.12 * focus + 0.05 * s.openX * focus
    } else if (s.kind === 'vhs') {
      x = offIdx * 1.65
      y = 0.04 * focus - absO * 0.1
      z = -absO * 1.35 + 0.75 * focus + 0.25 * s.openX * focus
      rotY = -sign * 0.82 * (1 - focus) + s.tx * 0.32 * focus
      rotZ = -offIdx * 0.04
      rotX = 0.05 - 0.03 * focus - s.ty * 0.2 * focus + 0.1 * s.openX * focus
      baseScale = 1.02 + 0.14 * focus + 0.06 * s.openX * focus
    } else {
      const bw = m.bookDim?.bw ?? 1.1
      const op = s.openX * focus
      const edge = smoothEdge(2.92, 3.48, absO)
      const coverAngle = (0.22 * focus + (Math.PI - 0.22) * op) * focus
      const flipAngle = focus > 0.8 && s.flipT && s.flipT > 0 && s.flipT < 1 ? s.flipT * Math.PI : 0
      const swing = Math.max(Math.sin(coverAngle) * op, Math.sin(flipAngle))
      edgeScale = 1 - edge
      x = offIdx * 1.04 + sign * (0.46 + 1.35 * s.openX) * (1 - focus) + bw * 0.5 * op
      y = 0.06 * focus * (1 - s.openX) - absO * 0.02 - edge * 0.22
      z = -0.8 * (1 - focus) - absO * 0.24 - edge * 1.4 + 1.08 * focus + 0.2 * op - swing * 1.25
      rotX = (0.04 - s.ty * 0.24 * focus) * (1 - op)
      rotY = 0.95 * (1 - focus) + sign * edge * 0.45 + (0.08 * focus + s.tx * 0.3 * focus) * (1 - op)
      rotZ = 0
      baseScale = 1.0 + 0.08 * focus + 0.04 * op
    }

    if (edgeScale <= 0.02) continue
    m.root.position.set(x, y, z)
    m.root.rotation.set(rotX, rotY, rotZ)
    m.root.scale.setScalar(baseScale * edgeScale)

    if (focus > 0.35 && m.spin.length) {
      const rate = s.kind === 'vinyl' ? (1.6 + s.grooveRate * 2.2) * (1 + s.openX * 0.65) : 1.9 * (1 + s.openX * 0.5)
      m.spin.forEach((p, idx) => {
        p.rotation.z -= s.d * rate * focus * (m.spinRates[idx] ?? 1)
      })
      spinning = true
    }
    if (m.slide) m.slide.position.x = 0.06 + 0.52 * focus + 0.26 * s.openX * focus
    if (m.hinge) m.hinge.rotation.y = (-0.22 * focus - (Math.PI - 0.22) * s.openX * focus) * focus
    if (m.pageFlip) {
      const ft = s.flipT ?? 0
      if (focus > 0.8 && ft > 0 && ft < 1) {
        m.pageFlip.visible = true
        m.pageFlip.rotation.y = -(s.flipDir === -1 ? 1 - ft : ft) * Math.PI
      } else m.pageFlip.visible = false
    }
    visible.push(m)
  }
  return { visible, spinning }
}
