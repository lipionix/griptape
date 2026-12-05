/** three.js carousel renderer (D-34): studio softbox, unified arc stage per shelf, clipped scissors + dither post. */
import {
  AmbientLight,
  DirectionalLight,
  LinearFilter,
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

export { bindCarousel, clipFor } from './input'
export type { ClipRect, StageDraw } from './layout'

import { layoutStage, type StageDraw } from './layout'
import { buildModel, type Kind, type Label, type Model } from './models'
import { createPost } from './post'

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

export function createShelfRenderer(tokens: Tokens, lite = false) {
  const canvas = document.createElement('canvas')
  canvas.className = 'shelf3d'
  canvas.setAttribute('aria-hidden', 'true')
  document.body.append(canvas)
  let renderer: WebGLRenderer
  try {
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'low-power' })
  } catch {
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false })
  }
  renderer.setPixelRatio(1)
  renderer.setClearColor(0x000000, 0)
  const target = new WebGLRenderTarget(1, 1, { minFilter: NearestFilter, magFilter: NearestFilter })
  const hiTarget = new WebGLRenderTarget(1, 1, { minFilter: LinearFilter, magFilter: LinearFilter })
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
    const baseZ =
      kind === 'vhs'
        ? (narrow ? 8.3 : 5.8) - openX * 0.2
        : kind === 'vinyl'
          ? (narrow ? 8.2 : 6.9) - openX * 0.2
          : narrow
            ? 8.9 - openX * 1.1
            : 8.4 - openX * 1.65
    const wantW = kind === 'book' ? 1.55 + openX * 1.2 : kind === 'vhs' ? 2.3 : 2.15
    const objZ = kind === 'book' ? 1.08 + openX * 0.2 : 0.8 + openX * 0.2
    const fitZ = objZ + wantW / (2 * Math.tan((camera.fov * Math.PI) / 360) * Math.max(aspect, 0.45))
    camera.position.z = Math.max(baseZ, fitZ)
    camera.updateProjectionMatrix()
  }
  const post = createPost(tokens)
  const rawPixel = Math.max(1, Math.min(2, Math.round(tokens.cellPx / 3)))
  const basePixel = lite ? Math.max(2, rawPixel) : rawPixel
  const hiDpr = Math.min(2, devicePixelRatio || 1)
  const css = getComputedStyle(document.documentElement)
  const fonts = { mono: css.getPropertyValue('--font-mono'), display: css.getPropertyValue('--font-display') }
  let w = 0
  let h = 0
  let tw = 1
  let th = 1
  let hiW = 1
  let hiH = 1
  let isHi = false
  const resize = (hi = isHi) => {
    isHi = hi
    w = canvas.clientWidth || innerWidth
    h = canvas.clientHeight || innerHeight
    tw = Math.ceil(w / basePixel)
    th = Math.ceil(h / basePixel)
    hiW = Math.ceil(w * hiDpr)
    hiH = Math.ceil(h * hiDpr)
    const cw = hi ? hiW : tw
    const ch = hi ? hiH : th
    canvas.style.imageRendering = hi ? 'auto' : ''
    if (canvas.width !== cw || canvas.height !== ch) renderer.setSize(cw, ch, false)
    if (target.width !== tw || target.height !== th) target.setSize(tw, th)
    if (hi && (hiTarget.width !== hiW || hiTarget.height !== hiH)) hiTarget.setSize(hiW, hiH)
  }
  resize(false)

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
      const cwNow = canvas.clientWidth || innerWidth
      const chNow = canvas.clientHeight || innerHeight
      if (cwNow !== w || chNow !== h || bookOpen !== isHi) resize(bookOpen)
      const renderTo = (rt: WebGLRenderTarget, px: number, list: { st: StageDraw; models: Model[] }[]) => {
        rt.scissorTest = false
        renderer.setRenderTarget(rt)
        renderer.clear()
        rt.scissorTest = true
        for (const { st, models } of list) {
          if (!models.length) continue
          const { kind, rect, clip, openX } = st
          const cl = Math.max(rect.left, clip.l)
          const ct = Math.max(rect.top, clip.t)
          const cr = Math.min(rect.right, clip.r)
          const cb = Math.min(rect.bottom, clip.b)
          if (cr <= cl + 1 || cb <= ct + 1) continue
          const vx = Math.round(rect.left / px)
          const vw = Math.max(1, Math.round(rect.width / px))
          const vh = Math.max(1, Math.round(rect.height / px))
          const vy = rt.height - Math.round(rect.top / px) - vh
          const sx = Math.max(0, Math.round(cl / px))
          const sy = Math.max(0, rt.height - Math.round(cb / px))
          const sw = Math.min(rt.width - sx, Math.round((cr - cl) / px))
          const sh = Math.min(rt.height - sy, Math.round((cb - ct) / px))
          if (sw <= 0 || sh <= 0) continue
          setCameraFor(kind, vw / vh, openX)
          rt.viewport.set(vx, vy, vw, vh)
          rt.scissor.set(sx, sy, sw, sh)
          renderer.setRenderTarget(rt)
          for (const m of models) m.root.visible = true
          renderer.render(scene, camera)
          for (const m of models) m.root.visible = false
        }
      }

      let spinning = false
      const loPass: { st: StageDraw; models: Model[] }[] = []
      const hiPass: { st: StageDraw; models: Model[] }[] = []
      for (const st of stages) {
        const laid = layoutStage(st)
        if (laid.spinning) spinning = true
        if (st.kind === 'book' && st.openX > 0.35 && st.models.length) {
          const idx = ((Math.round(st.pos) % st.models.length) + st.models.length) % st.models.length
          const active = st.models[idx]
          loPass.push({ st, models: laid.visible.filter((m) => m !== active) })
          if (active) hiPass.push({ st, models: [active] })
        } else {
          loPass.push({ st, models: laid.visible })
        }
      }

      renderTo(target, basePixel, loPass)
      if (bookOpen) renderTo(hiTarget, 1 / hiDpr, hiPass)

      renderer.setRenderTarget(null)
      const u = post.material.uniforms
      renderer.autoClear = false
      renderer.clear()
      if (u.tSrc) u.tSrc.value = target.texture
      u.uRes?.value.set(tw, th)
      if (u.uCleanPaper) u.uCleanPaper.value = 0
      renderer.render(post.scene, post.camera)
      if (bookOpen) {
        if (u.tSrc) u.tSrc.value = hiTarget.texture
        u.uRes?.value.set(hiW, hiH)
        if (u.uCleanPaper) u.uCleanPaper.value = 1
        renderer.render(post.scene, post.camera)
      }
      renderer.autoClear = true
      return spinning
    },
    dispose() {
      envRt.dispose()
      renderer.dispose()
      target.dispose()
      hiTarget.dispose()
      canvas.remove()
    },
  }
}
