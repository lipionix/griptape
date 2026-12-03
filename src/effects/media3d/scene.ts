/** three.js shelf renderer (D-34): procedural studio softbox, telephoto camera, clipped scissors + dither post. */
import {
  AmbientLight,
  DirectionalLight,
  Mesh,
  MeshBasicMaterial,
  NearestFilter,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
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

export interface DrawItem {
  model: Model
  rect: DOMRect
  clip: ClipRect
  zoom?: number
}

/** Bake a tiny procedural studio softbox environment once so clearcoat & vinyl grooves catch crisp reflections. */
function makeStudioEnv(renderer: WebGLRenderer) {
  const pmrem = new PMREMGenerator(renderer)
  const env = new Scene()
  const strip = (w: number, h: number, color: number, x: number, y: number, z: number, rx = 0, ry = 0) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color }))
    m.position.set(x, y, z)
    m.rotation.set(rx, ry, 0)
    env.add(m)
  }
  strip(8, 2.2, 0xffffff, 0, 5, 2, Math.PI / 2, 0)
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
  scene.add(new AmbientLight(0xffffff, 0.34))
  const key = new DirectionalLight(0xfff6e8, 2.3)
  key.position.set(-3, 4, 6)
  const rim = new DirectionalLight(0xeef4ff, 1.9)
  rim.position.set(4, -1.5, -3)
  const fill = new DirectionalLight(0xffffff, 0.48)
  fill.position.set(0, -4, 3)
  scene.add(key, rim, fill)

  const camera = new PerspectiveCamera(14, 1, 0.1, 50)
  const post = createPost(tokens)
  const pixel = Math.max(2, Math.min(3, Math.round(tokens.cellPx / 2)))
  const css = getComputedStyle(document.documentElement)
  const fonts = { mono: css.getPropertyValue('--font-mono'), display: css.getPropertyValue('--font-display') }
  let w = 0
  let h = 0
  const resize = () => {
    w = innerWidth
    h = innerHeight
    renderer.setSize(w, h, false)
    target.setSize(Math.ceil(w / pixel), Math.ceil(h / pixel))
    post.material.uniforms.uRes?.value.set(target.width, target.height)
  }
  resize()

  return {
    resize,
    add(kind: Kind, label: Label): Model {
      const m = buildModel(kind, label, fonts)
      m.root.visible = false
      scene.add(m.root)
      return m
    },
    render(items: DrawItem[]) {
      if (innerWidth !== w || innerHeight !== h) resize()
      renderer.setRenderTarget(target)
      target.scissorTest = false
      renderer.setRenderTarget(target)
      renderer.clear()
      target.scissorTest = true
      for (const { model, rect, clip, zoom = 1 } of items) {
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

        const aspect = vw / vh
        // Pull camera slightly back on narrow slots (books) so wide cover swings & tilt never clip
        camera.position.z = (aspect < 0.85 ? 10 / (aspect * 1.15) : 10) / zoom
        camera.aspect = aspect
        camera.updateProjectionMatrix()

        target.viewport.set(vx, vy, vw, vh)
        target.scissor.set(sx, sy, sw, sh)
        renderer.setRenderTarget(target)
        model.root.visible = true
        renderer.render(scene, camera)
        model.root.visible = false
      }
      renderer.setRenderTarget(null)
      const u = post.material.uniforms
      if (u.tSrc) u.tSrc.value = target.texture
      renderer.render(post.scene, post.camera)
    },
    dispose() {
      envRt.dispose()
      renderer.dispose()
      target.dispose()
      canvas.remove()
    },
  }
}
