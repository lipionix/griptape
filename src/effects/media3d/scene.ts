/** three.js carousel renderer (D-34): studio softbox, unified arc stage per shelf, clipped scissors + dither post. */
import {
  AmbientLight,
  DirectionalLight,
  Mesh,
  MeshBasicMaterial,
  NearestFilter,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Raycaster,
  Scene,
  Vector2,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three'
import type { Tokens } from '../../lib/tokens'
import { buildModel, type Kind, type Label, type Model } from './models'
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
      if (offIdx >= 0) {
        edgeScale = 1 - smoothEdge(2.8, 4.1, offIdx)
        x = -0.14 + offIdx * 0.2 - 0.14 * s.openX * focus
        y = offIdx * 0.16 - 0.14 * focus
        z = 0.7 * focus - offIdx * 0.82 + 0.2 * s.openX * focus
        rotX = -0.05 * (1 - focus) + 0.03 * focus - s.ty * 0.2 * focus
        rotY = -0.14 * (1 - focus) - offIdx * 0.03 + s.tx * 0.3 * focus
        rotZ = -offIdx * 0.02
      } else {
        const flip = clamp(-offIdx, 0, 1.3)
        edgeScale = 1 - smoothEdge(0.32, 0.98, flip)
        x = -0.14 * focus - flip * 0.42
        y = -0.14 * focus - flip * 0.95
        z = 0.7 + flip * 0.85
        rotX = 0.03 + flip * 0.92 - s.ty * 0.2 * focus
        rotY = s.tx * 0.3 * focus + flip * 0.12
        rotZ = flip * 0.08
      }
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
      x = offIdx * 0.56 + sign * 0.68 * (1 - focus) + 0.28 * s.openX * focus
      y = 0.06 * focus - 0.04 * (1 - focus)
      z = -1.15 * (1 - focus) - absO * 0.2 + 1.05 * focus + 0.2 * s.openX * focus
      rotY = 1.48 * (1 - focus) + 0.1 * focus + s.tx * 0.3 * focus
      rotZ = 0
      baseScale = 1.0 + 0.08 * focus + 0.04 * s.openX * focus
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
    if (m.slide) m.slide.position.x = 0.22 + 0.36 * focus + 0.3 * s.openX * focus
    if (m.hinge) m.hinge.rotation.y = (-0.22 * focus - 1.65 * s.openX * focus) * focus
    visible.push(m)
  }
  return { visible, spinning }
}

function makeStudioEnv(renderer: WebGLRenderer) {
  const pmrem = new PMREMGenerator(renderer)
  const env = new Scene()
  const strip = (w: number, h: number, color: number, x: number, y: number, z: number, rx = 0, ry = 0) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color }))
    m.position.set(x, y, z)
    m.rotation.set(rx, ry, 0)
    env.add(m)
  }
  strip(9, 2.4, 0xffffff, 0, 5, 2, Math.PI / 2, 0)
  strip(2.4, 7, 0xfff3de, -5, 1, 3, 0, Math.PI / 3)
  strip(1.8, 7, 0xd8e4ff, 5, 0, -2, 0, -Math.PI * 0.65)
  const rt = pmrem.fromScene(env, 0.04)
  env.traverse((o) => {
    if (o instanceof Mesh) {
      o.geometry.dispose()
      ;(o.material as MeshBasicMaterial).dispose()
    }
  })
  pmrem.dispose()
  return rt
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
    const baseZ = kind === 'vhs' ? (narrow ? 7.6 : 5.8) : kind === 'vinyl' ? (narrow ? 8.2 : 6.9) : narrow ? 9.6 : 8.4
    camera.position.z = baseZ - openX * 0.2
    camera.updateProjectionMatrix()
  }
  const post = createPost(tokens)
  const pixel = Math.max(1, Math.min(2, Math.round(tokens.cellPx / 3)))
  const css = getComputedStyle(document.documentElement)
  const fonts = { mono: css.getPropertyValue('--font-mono'), display: css.getPropertyValue('--font-display') }
  let w = 0
  let h = 0
  const resize = () => {
    w = innerWidth
    h = innerHeight
    const tw = Math.ceil(w / pixel)
    const th = Math.ceil(h / pixel)
    // Backing store matches low-res target (CSS image-rendering: pixelated upscales for free -> 9x less post work)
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
      if (innerWidth !== w || innerHeight !== h) resize()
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
