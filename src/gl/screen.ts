/** Global fixed WebGL2 field (docs/effects.md): Pass A cell sim -> Pass B CRT display. */

import type { FieldHost } from '../lib/field'
import { approachProgram, type FieldProgram, resolveProgram } from '../lib/program'
import { type Tick, ticker } from '../lib/ticker'
import type { Tier } from '../lib/tier'
import type { Tokens } from '../lib/tokens'
import { compile, makeTex, type Rect } from './core'
import { createGovernor, type Quality } from './governor'
import { createHand } from './hand'
import { createMarks } from './marks'
import { bendRect, rasterMask, readQuiet } from './measure'
import { DISP_U, display, MAX_QUIET, SIM_U, sim, vert } from './shaders'
import { createTape } from './tape'
import { createTargets } from './targets'

export interface ScreenApi extends FieldHost {
  setProgram(p: FieldProgram): void
  setCrt(v: number): void
  /** Channel jump tear: resets scroll velocity (no false rewind smear) and defers mask raster until settled. */
  tune(): void
  degauss(): void
  relic(): void
  blackwall(): void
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
    dpr: 1, // field cells are 6-10px chunky LED pixels; dpr 1 cuts fragment work 2.25x with zero visual loss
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
  const tg = createTargets(gl)
  const tape = createTape(opts.animate)
  let maskTex = tex(1, 1, new Uint8Array([0]), 'r8')
  let maskH = 0
  let quiet: Rect[] = []

  function resize() {
    cssW = innerWidth
    cssH = Math.max(innerHeight, document.documentElement.clientHeight)
    const cw = Math.round(cssW * q.dpr)
    const ch = Math.round(cssH * q.dpr)
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw
      canvas.height = ch
    }
    const ngw = Math.ceil(cssW / cell) + 1
    const ngh = Math.ceil(cssH / cell) + 1
    if (ngw !== gw || ngh !== gh) {
      gw = ngw
      gh = ngh
      tg.resize(gw, gh)
    }
  }

  const measureMask = () => {
    const m = rasterMask(cell, gw)
    maskH = m.h
    if (!m.data) return
    gl.deleteTexture(maskTex)
    maskTex = tex(gw, maskH, m.data, 'r8')
  }
  const remeasure = () => {
    quiet = readQuiet()
    measureMask()
    renderOnce()
  }

  const cur = resolveProgram()
  let target = cur
  const marks = createMarks(cell, full)
  const handFx = createHand(opts.animate, full)
  let introT0 = opts.introT0 ?? -1e9 // performance.now() when the intro started

  const locs = <N extends string>(p: WebGLProgram, names: readonly N[]) =>
    Object.fromEntries(names.map((n) => [n, loc(p, n)])) as Record<N, WebGLUniformLocation | null>
  const u = { s: locs(simP, SIM_U), d: locs(dispP, DISP_U) }
  const quietBuf = new Float32Array(MAX_QUIET * 4)
  const capBuf = new Float32Array(MAX_QUIET)
  const phosBuf = new Float32Array(tokens.phos.flat())

  let time = 0
  // Separate quiet refresh (cheap) from mask re-rasterisation (expensive Canvas2D + getImageData).
  let quietDirty = false
  let maskTimer: number | undefined
  let jumpAt = -9
  const scheduleMask = (delay = 120) => {
    clearTimeout(maskTimer)
    maskTimer = window.setTimeout(() => {
      measureMask()
      renderOnce()
    }, delay)
  }
  function render(dt: number) {
    if (quietDirty) {
      quiet = readQuiet()
      quietDirty = false
    }
    time += dt
    const k = dt === 0 ? 1 : 1 - Math.exp(-dt / 0.18) // ~500 ms settle; static frames jump
    approachProgram(cur, target, k)

    marks.update(dt, time)
    const handU = handFx.update(dt, time, target.hand, marks.lamp, { w: gw, h: gh }, cssW, cssH)

    // Map DOM quiet zones through the display bend so the dim field stays under text.
    const sy = scrollY
    let qn = 0
    for (const r of quiet) {
      if (qn >= MAX_QUIET) break
      if (r.x1 <= r.x0 || r.y1 <= r.y0 || r.x1 < 0 || r.x0 > cssW || r.y1 - sy < 0 || r.y0 - sy > cssH) continue
      const rBend = bendRect(r, sy, cssW, cssH, q.bend)
      capBuf[qn] = r.cap
      quietBuf.set([rBend.x0 / cell, rBend.y0 / cell, rBend.x1 / cell, rBend.y1 / cell], qn++ * 4)
    }

    // pass A: sim
    tg.bindWrite()
    tape.update(dt, time)
    gl.viewport(0, 0, gw, gh)
    gl.useProgram(simP)
    gl.uniform2f(u.s.uGrid, gw, gh)
    gl.uniform1f(u.s.uTime, time)
    // a frozen scan bar/rain reads as a blob: static frames show noise only
    const still = !opts.animate
    gl.uniform4f(u.s.uProg, cur.noise, still ? 0 : cur.scan, still ? 0 : cur.rain, cur.rings)
    gl.uniform2f(u.s.uProg2, cur.level, cur.speed)
    gl.uniform3f(u.s.uLamp, marks.lamp.x, marks.lamp.y, marks.lamp.s)
    gl.uniform4f(u.s.uHand, handU[0], handU[1], handU[2], handU[3])
    gl.uniform4fv(u.s.uStamps, marks.stampBuf)
    gl.uniform1f(u.s.uIntro, Math.min(1, Math.max(0, (performance.now() - introT0) / 1200)))
    gl.uniform4fv(u.s.uQuiet, quietBuf)
    gl.uniform1fv(u.s.uQuietCap, capBuf)
    gl.uniform1i(u.s.uQuietN, qn)
    gl.uniform3f(u.s.uMaskInfo, maskH, sy / cell, maskH ? 1 : 0)
    gl.uniform1i(u.s.uOctaves, tier === 'lite' ? 1 : 2)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, maskTex)
    gl.uniform1i(u.s.uMask, 0)
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, tg.previous())
    gl.uniform1i(u.s.uPrev, 1)
    // Clamp dt so returning from another browser tab keeps the trail intact instead of wiping it
    gl.uniform1f(u.s.uPersist, dt > 0 ? 0.91 ** (Math.min(dt, 0.05) * 60) : 0)
    gl.activeTexture(gl.TEXTURE0)
    gl.drawArrays(gl.TRIANGLES, 0, 3)

    // pass B: display
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.useProgram(dispP)
    gl.bindTexture(gl.TEXTURE_2D, tg.current())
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
    gl.uniform4fv(u.d.uTape, tape.out)
    gl.uniform1f(u.d.uDegauss, tape.degaussVal)
    gl.uniform2fv(u.d.uCyber, tape.cyber)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    tg.swap()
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
    remeasure()
  }
  const ro = new ResizeObserver(remeasure)
  ro.observe(document.body)
  const markDirty = () => {
    quietDirty = true
    scheduleMask(time - jumpAt < 0.44 ? 440 : 120)
    renderOnce()
  }
  addEventListener('resize', onResize)
  addEventListener('scroll', markDirty, { capture: true, passive: true })
  const lost = (e: Event) => {
    e.preventDefault()
    api.destroy()
    opts.onLost()
  }
  canvas.addEventListener('webglcontextlost', lost)

  resize()
  quiet = readQuiet()
  measureMask()
  if (opts.animate) off = ticker.add(tick, { fps: q.fpsCap, priority: 10 })
  else {
    time = 4
    render(0)
  }

  const api: ScreenApi = {
    setProgram(p) {
      target = resolveProgram(p)
      markDirty()
    },
    setCrt(v) {
      tokens.crt = Math.max(0, Math.min(1, v))
      q.bend = full ? 0.1 * tokens.crt : 0
      renderOnce()
    },
    destroy() {
      clearTimeout(maskTimer)
      off?.()
      pending?.()
      ro.disconnect()
      removeEventListener('resize', onResize)
      removeEventListener('scroll', markDirty, { capture: true })
      canvas.removeEventListener('webglcontextlost', lost)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
    glitch: () => tape.tear(time, false),
    tune() {
      jumpAt = time
      tape.resetScroll()
      tape.tear(time, true)
      quietDirty = true
      scheduleMask(440)
    },
    degauss: () => tape.degauss(time),
    relic: () => tape.relic(time),
    blackwall: () => tape.blackwall(time),
    endIntro() {
      introT0 = -1e9
    },
    get fps() {
      return gov.state.fps
    },
  }
  return api
}
