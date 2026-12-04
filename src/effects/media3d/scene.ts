/** three.js carousel renderer (D-34): studio softbox, unified arc stage per shelf, clipped scissors + dither post. */
import {
  AmbientLight,
  DirectionalLight,
  NearestFilter,
  PerspectiveCamera,
  Raycaster,
  Scene,
  Vector2,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three'
import type { Tokens } from '../../lib/tokens'

export { bindCarousel, clipFor } from './input'

import { buildModel, type Kind, type Label, type Model, makeStudioEnv } from './models'
import { createPost } from './post'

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

function layoutStage(s: StageDraw): { visible: Model[]; spinning: boolean } {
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
      // Sweeping 5-record fan: hero sleeve + spinning disc centered, flanking sleeves angled 35° across the width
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
      // Wide 3/4 showcase shelf: all 7 books stay full size and part gently when the active book opens flat
      const bw = m.bookDim?.bw ?? 1.1
      const op = s.openX * focus
      edgeScale = 1
      x = offIdx * 1.04 + sign * (0.46 + 1.35 * s.openX) * (1 - focus) + bw * 0.5 * op
      y = 0.06 * focus * (1 - s.openX) - absO * 0.02
      z = -0.8 * (1 - focus) - absO * 0.24 + 1.08 * focus + 0.2 * op
      rotX = (0.04 - s.ty * 0.24 * focus) * (1 - op)
      rotY = 0.95 * (1 - focus) + (0.08 * focus + s.tx * 0.3 * focus) * (1 - op)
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

export function createShelfRenderer(tokens: Tokens) {
  const canvas = document.createElement('canvas')
  canvas.className = 'shelf3d'
  canvas.setAttribute('aria-hidden', 'true')
  document.body.append(canvas)
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'low-power' })
  renderer.setPixelRatio(1)
  renderer.setClearColor(0x000000, 0)
  const target = new WebGLRenderTarget(1, 1, { minFilter: NearestFilter, magFilter: NearestFilter })
  const scene = new Scene()
  const envRt = makeStudioEnv(renderer)
  scene.environment = envRt.texture
  scene.add(new AmbientLight(0xffffff, 0.36))
  const key = new DirectionalLight(0xfff6e8, 2.35)
  key.position.set(-3, 4, 6)
  const rim = new DirectionalLight(0xeef4ff, 1.9)
  rim.position.set(4, -1.5, -3)
  const fill = new DirectionalLight(0xffffff, 0.5)
  fill.position.set(0, -4, 3)
  scene.add(key, rim, fill)

  const camera = new PerspectiveCamera(22, 1, 0.1, 60)
  camera.position.z = 6.9
  const raycaster = new Raycaster()
  const ndc = new Vector2()
  const setCameraFor = (kind: Kind, aspect: number, openX: number) => {
    camera.aspect = aspect
    const narrow = aspect < 1.15
    camera.position.z =
      kind === 'vhs'
        ? (narrow ? 7.6 : 5.8) - openX * 0.2
        : kind === 'vinyl'
          ? (narrow ? 8.2 : 6.9) - openX * 0.2
          : narrow
            ? 8.4 - openX * 1.4
            : 8.4 - openX * 2.1
    camera.updateProjectionMatrix()
  }
  const post = createPost(tokens)
  const basePixel = Math.max(1, Math.min(2, Math.round(tokens.cellPx / 3)))
  let pixel = basePixel
  const css = getComputedStyle(document.documentElement)
  const fonts = { mono: css.getPropertyValue('--font-mono'), display: css.getPropertyValue('--font-display') }
  let w = 0
  let h = 0
  const resize = (px = pixel) => {
    pixel = px
    w = innerWidth
    h = innerHeight
    const tw = Math.ceil(w / pixel)
    const th = Math.ceil(h / pixel)
    renderer.setSize(tw, th, false)
    target.setSize(tw, th)
    post.material.uniforms.uRes?.value.set(tw, th)
  }
  resize()

  return {
    resize,
    add(kind: Kind, label: Label, onLoad?: () => void): Model {
      const m = buildModel(kind, label, fonts, onLoad)
      m.root.visible = false
      scene.add(m.root)
      return m
    },
    pick(st: StageDraw, clientX: number, clientY: number): number {
      const { rect } = st
      if (rect.width <= 0 || rect.height <= 0) return -1
      setCameraFor(st.kind, rect.width / rect.height, st.openX)
      const { visible } = layoutStage(st)
      for (const m of visible) m.root.updateMatrixWorld(true)
      ndc.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1)
      raycaster.setFromCamera(ndc, camera)
      const hits = raycaster.intersectObjects(
        visible.map((m) => m.root),
        true,
      )
      const hitObj = hits[0]?.object
      if (!hitObj) return -1
      return st.models.findIndex((m) => {
        let cur = hitObj as typeof hitObj | null
        while (cur) {
          if (cur === m.root) return true
          cur = cur.parent
        }
        return false
      })
    },
    render(stages: StageDraw[]): boolean {
      if (!stages.length) {
        if (canvas.style.visibility !== 'hidden') canvas.style.visibility = 'hidden'
        return false
      }
      if (canvas.style.visibility !== 'visible') canvas.style.visibility = 'visible'
      const bookOpen = stages.some((st) => st.kind === 'book' && st.openX > 0.35)
      const wantPixel = bookOpen ? 1 / Math.min(2, devicePixelRatio || 1) : basePixel
      if (innerWidth !== w || innerHeight !== h || Math.abs(wantPixel - pixel) > 1e-3) resize(wantPixel)
      if (post.material.uniforms.uCleanPaper) post.material.uniforms.uCleanPaper.value = bookOpen ? 1 : 0
      renderer.setRenderTarget(target)
      target.scissorTest = false
      renderer.setRenderTarget(target)
      renderer.clear()
      target.scissorTest = true
      let spinning = false
      for (const st of stages) {
        const { kind, rect, clip, openX } = st
        const cl = Math.max(rect.left, clip.l)
        const ct = Math.max(rect.top, clip.t)
        const cr = Math.min(rect.right, clip.r)
        const cb = Math.min(rect.bottom, clip.b)
        if (cr <= cl + 1 || cb <= ct + 1) continue

        const vx = Math.round(rect.left / pixel)
        const vw = Math.max(1, Math.round(rect.width / pixel))
        const vh = Math.max(1, Math.round(rect.height / pixel))
        const vy = target.height - Math.round(rect.top / pixel) - vh

        const sx = Math.max(0, Math.round(cl / pixel))
        const sy = Math.max(0, target.height - Math.round(cb / pixel))
        const sw = Math.min(target.width - sx, Math.round((cr - cl) / pixel))
        const sh = Math.min(target.height - sy, Math.round((cb - ct) / pixel))
        if (sw <= 0 || sh <= 0) continue

        setCameraFor(kind, vw / vh, openX)

        const laid = layoutStage(st)
        if (laid.spinning) spinning = true

        target.viewport.set(vx, vy, vw, vh)
        target.scissor.set(sx, sy, sw, sh)
        renderer.setRenderTarget(target)
        for (const m of laid.visible) m.root.visible = true
        renderer.render(scene, camera)
        for (const m of laid.visible) m.root.visible = false
      }
      renderer.setRenderTarget(null)
      const u = post.material.uniforms
      if (u.tSrc) u.tSrc.value = target.texture
      renderer.render(post.scene, post.camera)
      return spinning
    },
    dispose() {
      envRt.dispose()
      renderer.dispose()
      target.dispose()
      canvas.remove()
    },
  }
}
