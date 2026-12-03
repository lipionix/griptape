/**
 * The global field: one fixed WebGL2 canvas behind all content (docs/effects.md).
 * Pass A renders the cell-resolution simulation into a texture; pass B draws it to the screen with the CRT look.
 */

import type { FieldHost, FieldLayer } from '../lib/field'
import { type FieldProgram, resolveProgram } from '../lib/program'
import { type Tick, ticker } from '../lib/ticker'
import type { Tier } from '../lib/tier'
import type { Tokens } from '../lib/tokens'
import { compile, makeTex, type Rect } from './core'
import { createGovernor, type Quality } from './governor'
import { createMarks } from './marks'
import { rasterMask, readQuiet } from './measure'
import { display, MAX_QUIET, sim, vert } from './shaders'

export interface ScreenApi extends FieldHost {
  setProgram(p: FieldProgram): void
  /** Skip the intro etch (key/click/hash). */
  endIntro(): void
  destroy(): void
  /** Average fps over the last second (debug). */
  readonly fps: number
}

export function mountScreen(
  canvas: HTMLCanvasElement,
  opts: { tier: Tier; tokens: Tokens; animate: boolean; introT0?: number; onLost: () => void },
): ScreenApi {
  const ctx = canvas.getContext('webgl2', {
    antialias: false,
    alpha: false,
    depth: false,
    stencil: false,
    powerPreference: 'low-power',
    preserveDrawingBuffer: false,
  })
  if (!ctx) throw new Error('webgl2 unavailable')
  const gl: WebGL2RenderingContext = ctx
  const { tier, tokens } = opts
  const full = tier === 'full'
  const cell = Math.round(tokens.cellPx * (tier === 'lite' ? 1.5 : 1)) // fixed for the session
  const q: Quality = {
    dpr: Math.min(devicePixelRatio || 1, full ? 1.5 : 1),
    fpsCap: full ? 60 : 30,
    bloom: full ? 1 : 0,
    bend: full ? 0.1 * tokens.crt : 0,
  }

  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1) // R8 rows are not 4-byte aligned
  const simP = compile(gl, vert, sim)
  const dispP = compile(gl, vert, display)
  const loc = (p: WebGLProgram, n: string) => gl.getUniformLocation(p, n)

  const vbo = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)

  const tex = (w: number, h: number, data: ArrayBufferView | null, fmt: 'rgba' | 'r8') => makeTex(gl, w, h, data, fmt)

  let gw = 1,
    gh = 1,
    cssW = 1,
    cssH = 1
  let simTex: WebGLTexture | null = null
  const fbo = gl.createFramebuffer()
  let maskTex = tex(1, 1, new Uint8Array([0]), 'r8')
  let maskH = 0
  let quiet: Rect[] = []

  function resize() {
    cssW = innerWidth
    cssH = Math.max(innerHeight, document.documentElement.clientHeight)
    canvas.width = Math.round(cssW * q.dpr)
    canvas.height = Math.round(cssH * q.dpr)
    gw = Math.ceil(cssW / cell) + 1
    gh = Math.ceil(cssH / cell) + 1
    if (simTex) gl.deleteTexture(simTex)
    simTex = tex(gw, gh, null, 'rgba')
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, simTex, 0)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  }

  function measureQuiet() {
    quiet = readQuiet()
  }

  function measureMask() {
    const m = rasterMask(cell, gw)
    maskH = m.h
    if (!m.data) return
    gl.deleteTexture(maskTex)
    maskTex = tex(gw, maskH, m.data, 'r8')
  }

  // program crossfade
  let cur = resolveProgram()
  let target = cur
  const marks = createMarks(cell, full)
  let introT0 = opts.introT0 ?? -1e9 // performance.now() when the intro started

  const SIM_U = [
    'uGrid',
    'uTime',
    'uProg',
    'uProg2',
    'uLamp',
    'uStamps',
    'uQuiet',
    'uQuietCap',
    'uQuietN',
    'uMask',
    'uMaskInfo',
    'uOctaves',
    'uIntro',
  ] as const
  const DISP_U = [
    'uSim',
    'uGrid',
    'uRes',
    'uDpr',
    'uCell',
    'uCrt',
    'uBend',
    'uBloom',
    'uBg',
    'uPhos',
    'uSignal',
    'uGlitch',
  ] as const
  // null = uniform optimised out by the driver; gl.uniform* ignores null
  const locs = <N extends string>(p: WebGLProgram, names: readonly N[]) =>
    Object.fromEntries(names.map((n) => [n, loc(p, n)])) as Record<N, WebGLUniformLocation | null>
  const u = { s: locs(simP, SIM_U), d: locs(dispP, DISP_U) }
  const quietBuf = new Float32Array(MAX_QUIET * 4)
  const capBuf = new Float32Array(MAX_QUIET)
  const phosBuf = new Float32Array(tokens.phos.flat())

  let time = 0
  const layers = new Set<FieldLayer>()
  let glitchAt = -9 // last VCR tear start (animated tiers only)
  function render(dt: number) {
    time += dt
    const k = dt === 0 ? 1 : 1 - Math.exp(-dt / 0.18) // ~500 ms settle; static frames jump
    const next = { ...cur }
    for (const key of Object.keys(cur) as (keyof typeof cur)[]) next[key] = cur[key] + (target[key] - cur[key]) * k
    cur = next

    marks.update(dt, time)

    // visible quiet rects in cells (top-left origin)
    const sy = scrollY
    let qn = 0
    for (const r of quiet) {
      if (qn >= MAX_QUIET) break
      if (r.y1 - sy < 0 || r.y0 - sy > cssH) continue
      capBuf[qn] = r.cap
      quietBuf.set([r.x0 / cell, (r.y0 - sy) / cell, r.x1 / cell, (r.y1 - sy) / cell], qn++ * 4)
    }

    // pass A: sim
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
    gl.viewport(0, 0, gw, gh)
    gl.useProgram(simP)
    gl.uniform2f(u.s.uGrid, gw, gh)
    gl.uniform1f(u.s.uTime, time)
    // a frozen scan bar/rain reads as a blob: static frames show noise only
    const still = !opts.animate
    gl.uniform4f(u.s.uProg, cur.noise, still ? 0 : cur.scan, still ? 0 : cur.rain, cur.rings)
    gl.uniform2f(u.s.uProg2, cur.level, cur.speed)
    gl.uniform3f(u.s.uLamp, marks.lamp.x, marks.lamp.y, marks.lamp.s)
    gl.uniform4fv(u.s.uStamps, marks.stampBuf)
    gl.uniform1f(u.s.uIntro, Math.min(1, Math.max(0, (performance.now() - introT0) / 1200)))
    gl.uniform4fv(u.s.uQuiet, quietBuf)
    gl.uniform1fv(u.s.uQuietCap, capBuf)
    gl.uniform1i(u.s.uQuietN, qn)
    gl.uniform3f(u.s.uMaskInfo, maskH, sy / cell, maskH ? 1 : 0)
    gl.uniform1i(u.s.uOctaves, tier === 'lite' ? 1 : 3)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, maskTex)
    gl.uniform1i(u.s.uMask, 0)
    gl.drawArrays(gl.TRIANGLES, 0, 3)

    // effect layers (media3d) draw into the sim target; restore field state after
    for (const l of layers) l.draw({ gl, gw, gh, cell, time, dt })
    if (layers.size) {
      gl.bindVertexArray(null) // the field's quad lives in the default VAO
      gl.disable(gl.DEPTH_TEST)
      gl.disable(gl.SCISSOR_TEST)
      gl.disable(gl.CULL_FACE)
    }

    // pass B: display
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.useProgram(dispP)
    gl.bindTexture(gl.TEXTURE_2D, simTex)
    gl.uniform1i(u.d.uSim, 0)
    gl.uniform2f(u.d.uGrid, gw, gh)
    gl.uniform2f(u.d.uRes, canvas.width, canvas.height)
    gl.uniform1f(u.d.uDpr, canvas.width / cssW)
    gl.uniform1f(u.d.uCell, cell)
    gl.uniform1f(u.d.uCrt, tokens.crt)
    gl.uniform1f(u.d.uBend, q.bend)
    gl.uniform1f(u.d.uBloom, q.bloom)
    gl.uniform3f(u.d.uBg, ...tokens.bg)
    gl.uniform3fv(u.d.uPhos, phosBuf)
    gl.uniform3f(u.d.uSignal, ...tokens.signal)
    gl.uniform2f(u.d.uGlitch, Math.max(0, 1 - (time - glitchAt) / 0.4), Math.floor(time * 24))
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  const gov = createGovernor(full, q, { fps: (cap) => ticker.setFps(tick, cap), dpr: resize })

  const tick: Tick = (_t, dt) => {
    render(dt)
    gov.govern(dt)
  }
  let off: (() => void) | undefined
  let pending: (() => void) | undefined
  /** Static mode: draw one frame on demand through the shared ticker. */
  const renderOnce = () => {
    if (opts.animate || pending) return
    pending = ticker.add(() => {
      pending?.()
      pending = undefined
      render(0)
    })
  }

  const onResize = () => {
    resize()
    measureQuiet()
    measureMask()
    renderOnce()
  }
  const ro = new ResizeObserver(() => {
    measureQuiet()
    measureMask()
    renderOnce()
  })
  ro.observe(document.body)
  addEventListener('resize', onResize)
  addEventListener('scroll', renderOnce, { passive: true })
  const lost = (e: Event) => {
    e.preventDefault()
    api.destroy()
    opts.onLost()
  }
  canvas.addEventListener('webglcontextlost', lost)

  resize()
  measureQuiet()
  measureMask()
  if (opts.animate) off = ticker.add(tick, { fps: q.fpsCap, priority: 10 })
  else {
    time = 4
    render(0)
  }

  const api: ScreenApi = {
    setProgram(p) {
      target = resolveProgram(p)
      api.glitch()
      renderOnce()
    },
    destroy() {
      off?.()
      pending?.()
      ro.disconnect()
      removeEventListener('resize', onResize)
      removeEventListener('scroll', renderOnce)
      canvas.removeEventListener('webglcontextlost', lost)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
    glitch() {
      if (opts.animate && time > 1.5) glitchAt = time // not during the intro
    },
    addLayer(layer) {
      layers.add(layer)
      return () => layers.delete(layer)
    },
    endIntro() {
      introT0 = -1e9
    },
    get fps() {
      return gov.state.fps
    },
  }
  return api
}
