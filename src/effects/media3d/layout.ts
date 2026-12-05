/** Per-shelf 3D stage layout math (vinyl fan, VHS rack, 7-book showcase + open spread). */
import type { LayoutRect } from '../../lib/rect'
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
  rect: LayoutRect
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
  const aspect = s.rect.height > 0 ? s.rect.width / s.rect.height : 2
  const narrow = aspect < 1.25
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

    let fade = 1
    if (s.kind === 'vinyl') {
      edgeScale = 1 - smoothEdge(2.1, 2.85, absO)
      if (narrow) fade = 1 - smoothEdge(0.7, 1.3, absO)
      x = offIdx * (narrow ? 1.75 : 1.55) + sign * 0.3 * (1 - focus) - 0.16 * focus - 0.14 * s.openX * focus
      y = 0.04 * focus - absO * 0.07
      z = -absO * (narrow ? 1.25 : 0.92) + 0.8 * focus + 0.2 * s.openX * focus
      rotX = 0.03 - s.ty * 0.2 * focus
      rotY = -sign * 0.62 * (1 - focus) + s.tx * 0.3 * focus
      rotZ = -offIdx * 0.03
      baseScale = 1.0 + 0.12 * focus + 0.05 * s.openX * focus
    } else if (s.kind === 'vhs') {
      if (narrow) fade = 1 - smoothEdge(0.55, 1.05, absO)
      x = offIdx * (narrow ? 1.9 : 1.65)
      y = 0.04 * focus - absO * 0.1
      z = -absO * (narrow ? 1.75 : 1.35) + 0.75 * focus + 0.25 * s.openX * focus
      rotY = -sign * 0.82 * (1 - focus) + s.tx * 0.32 * focus
      rotZ = -offIdx * 0.04
      rotX = 0.05 - 0.03 * focus - s.ty * 0.2 * focus + 0.1 * s.openX * focus
      baseScale = 1.02 + 0.14 * focus + 0.06 * s.openX * focus
    } else {
      const bw = m.bookDim?.bw ?? 1.1
      const op = s.openX * focus
      const coverAngle = (0.22 * focus + (Math.PI - 0.22) * op) * focus
      const swing = Math.sin(coverAngle) * op
      const ft = s.flipT ?? 0
      const flipping = ft > 0 && op > 0.35 && focus > 0.8
      const fe = ft < 0.5 ? 4 * ft * ft * ft : 1 - (-2 * ft + 2) ** 3 / 2
      const leafAngle = flipping ? ((s.flipDir ?? 1) >= 0 ? -Math.PI * fe : -Math.PI * (1 - fe)) : 0
      const leafSwing = flipping ? Math.sin(Math.abs(leafAngle)) : 0
      edgeScale = 1
      fade = narrow ? 1 - smoothEdge(0.95, 1.55, absO) : 1 - smoothEdge(3.0, 3.48, absO)
      if (s.openX > 0.05 && focus < 0.5) fade *= 1 - s.openX * 0.85
      x = offIdx * (narrow ? 1.18 : 1.04) + sign * (0.46 + 1.35 * s.openX) * (1 - focus) + bw * 0.5 * op
      y = 0.06 * focus * (1 - s.openX) - absO * 0.02
      z = -0.8 * (1 - focus) - absO * 0.24 + 1.08 * focus + 0.2 * op - swing * 1.15 - leafSwing * bw * 1.15 * op
      rotX = (0.04 - s.ty * 0.24 * focus) * (1 - op)
      rotY = 0.95 * (1 - focus) + (0.08 * focus + s.tx * 0.3 * focus) * (1 - op)
      rotZ = 0
      baseScale = 1.0 + 0.08 * focus + 0.04 * op
      if (m.flipLeaf) {
        m.flipLeaf.visible = flipping
        if (flipping) m.flipLeaf.rotation.y = leafAngle
      }
    }

    if (edgeScale <= 0.02 || fade <= 0.02) continue
    m.setFade(fade)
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
    visible.push(m)
  }
  return { visible, spinning }
}
