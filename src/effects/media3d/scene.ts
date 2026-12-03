/** three.js shelf renderer (D-34): one lazy canvas for all shelves, telephoto camera, low-res target + dither post. */
import {
  AmbientLight,
  DirectionalLight,
  NearestFilter,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three'
import type { Tokens } from '../../lib/tokens'
import { buildModel, type Kind, type Label, type Model } from './models'
import { createPost } from './post'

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
  scene.add(new AmbientLight(0xffffff, 0.35))
  const key = new DirectionalLight(0xffffff, 3)
  key.position.set(-3, 4, 6)
  const rim = new DirectionalLight(0xffffff, 1.6)
  rim.position.set(4, -1, -3)
  scene.add(key, rim)
  const camera = new PerspectiveCamera(14, 1, 0.1, 50) // arcmarumo: fov 14 at z 10, flat graphic silhouettes
  camera.position.z = 10
  const post = createPost(tokens)
  const pixel = Math.max(2, Math.round(tokens.cellPx / 2)) // half a field cell: same pixel family, readable labels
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
    render(items: { model: Model; rect: DOMRect }[], time: number) {
      if (innerWidth !== w || innerHeight !== h) resize()
      renderer.setRenderTarget(target)
      target.scissorTest = false
      renderer.setRenderTarget(target) // apply the unscissored state before clearing
      renderer.clear()
      target.scissorTest = true
      for (const { model, rect } of items) {
        const x = Math.round(rect.left / pixel)
        const vw = Math.round(rect.width / pixel)
        const vh = Math.round(rect.height / pixel)
        const y = target.height - Math.round(rect.top / pixel) - vh
        target.viewport.set(x, y, vw, vh)
        target.scissor.set(x, y, vw, vh)
        renderer.setRenderTarget(target) // three copies viewport/scissor from the target here
        camera.aspect = vw / vh
        camera.updateProjectionMatrix()
        model.root.visible = true
        renderer.render(scene, camera)
        model.root.visible = false
      }
      renderer.setRenderTarget(null)
      const u = post.material.uniforms
      if (u.tSrc) u.tSrc.value = target.texture
      if (u.uTime) u.uTime.value = time
      renderer.render(post.scene, post.camera)
    },
    dispose() {
      renderer.dispose()
      target.dispose()
      canvas.remove()
    },
  }
}
