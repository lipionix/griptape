/**
 * The global field: one fixed WebGL2 canvas behind all content (docs/effects.md).
 * Pass A renders the cell-resolution simulation into a texture; pass B draws it to the screen with the CRT look.
 */

import { pointer } from '../lib/pointer'
import { type FieldProgram, resolveProgram } from '../lib/program'
import { type Tick, ticker } from '../lib/ticker'
import type { Tier } from '../lib/tier'
import type { Tokens } from '../lib/tokens'
import { display, MAX_QUIET, MAX_STAMPS, sim, vert } from './shaders'

export interface ScreenApi {
  setProgram(p: FieldProgram): void
  /** Re-measure quiet zones and masks (call after layout changes). */
  remeasure(): void
  destroy(): void
  /** Average fps over the last second (debug). */
  readonly fps: number
}

/** Throws instead of returning null (WebGL object creation only fails on context loss). */
function must<T>(value: T | null, what: string): T {
  if (value === null) throw new Error(`field: ${what} failed`)
  return value
}

interface Rect {
  x0: number
  y0: number
  x1: number
  y1: number
  cap: number
} // css px, document space; cap = max field level inside

function compile(gl: WebGL2RenderingContext, vs: string, fs: string): WebGLProgram {
  const p = must(gl.createProgram(), 'createProgram')
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ] as const) {
    const s = must(gl.createShader(type), 'createShader')
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(`field shader: ${gl.getShaderInfoLog(s)}`)
    gl.attachShader(p, s)
  }
  gl.bindAttribLocation(p, 0, 'aPos')
  gl.linkProgram(p)
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`field link: ${gl.getProgramInfoLog(p)}`)
  return p
}

export function mountScreen(
  canvas: HTMLCanvasElement,
  opts: { tier: Tier; tokens: Tokens; animate: boolean; onLost: () => void },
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
  let dpr = Math.min(devicePixelRatio || 1, full ? 1.5 : 1)
  let fpsCap = full ? 60 : 30
  let bloom = full ? 1 : 0
  let bend = full ? 0.1 * tokens.crt : 0

  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1) // R8 rows are not 4-byte aligned
  const simP = compile(gl, vert, sim)
  const dispP = compile(gl, vert, display)
  const loc = (p: WebGLProgram, n: string) => gl.getUniformLocation(p, n)

  const vbo = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)

  const tex = (w: number, h: number, data: ArrayBufferView | null, fmt: 'rgba' | 'r8') => {
    const t = must(gl.createTexture(), 'createTexture')
    gl.bindTexture(gl.TEXTURE_2D, t)
    if (fmt === 'rgba') gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data)
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, w, h, 0, gl.RED, gl.UNSIGNED_BYTE, data)
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST)
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)
    return t
  }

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
    canvas.width = Math.round(cssW * dpr)
    canvas.height = Math.round(cssH * dpr)
    gw = Math.ceil(cssW / cell) + 1
    gh = Math.ceil(cssH / cell) + 1
    if (simTex) gl.deleteTexture(simTex)
    simTex = tex(gw, gh, null, 'rgba')
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, simTex, 0)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  }

  function measureQuiet() {
    const sy = scrollY
    quiet = [...document.querySelectorAll<HTMLElement>('[data-quiet]')].map((el) => {
      const r = el.getBoundingClientRect()
      // data-quiet (text) caps the field at phos-0; data-quiet="display" (big Handjet type) at phos-1
      return { x0: r.left, y0: r.top + sy, x1: r.right, y1: r.bottom + sy, cap: el.dataset.quiet === 'display' ? 2 : 1 }
    })
  }

  /** Rasterise [data-mask] text with its real font into a cell-resolution mask (document space). */
  function measureMask() {
    const els = [...document.querySelectorAll<HTMLElement>('[data-mask]')]
    if (!els.length) {
      maskH = 0
      return
    }
    const sy = scrollY
    const bottom = Math.max(...els.map((e) => e.getBoundingClientRect().bottom + sy))
    maskH = Math.ceil(bottom / cell) + 2
    const c = document.createElement('canvas')
    c.width = gw
    c.height = maskH
    const g = must(c.getContext('2d', { willReadFrequently: true }), 'mask 2d context')
    g.fillStyle = '#fff'
    g.textBaseline = 'alphabetic'
    for (const el of els) {
      const cs = getComputedStyle(el)
      const range = document.createRange()
      range.selectNodeContents(el)
      const r = range.getBoundingClientRect()
      const size = parseFloat(cs.fontSize) / cell
      g.font = `${cs.fontWeight} ${size}px ${cs.fontFamily}`
      const m = g.measureText(el.textContent ?? '')
      // centre the glyph box vertically in the line box
      const lineTop = (r.top + sy) / cell
      const glyphH = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent
      const baseline = lineTop + (r.height / cell - glyphH) / 2 + m.actualBoundingBoxAscent
      g.fillText(el.textContent ?? '', r.left / cell, baseline)
    }
    const img = g.getImageData(0, 0, gw, maskH).data
    const data = new Uint8Array(gw * maskH)
    for (let i = 0; i < data.length; i++) data[i] = (img[i * 4 + 3] ?? 0) > 110 ? 255 : 0
    gl.deleteTexture(maskTex)
    maskTex = tex(gw, maskH, data, 'r8')
  }

  // program crossfade
  let cur = resolveProgram()
  let target = cur
  const stamps: { x: number; y: number; t0: number }[] = []
  const lamp = { x: -1e4, y: -1e4, s: 0 }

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
  ] as const
  const DISP_U = ['uSim', 'uGrid', 'uRes', 'uDpr', 'uCell', 'uCrt', 'uBend', 'uBloom', 'uBg', 'uPhos'] as const
  // null = uniform optimised out by the driver; gl.uniform* ignores null
  const locs = <N extends string>(p: WebGLProgram, names: readonly N[]) =>
    Object.fromEntries(names.map((n) => [n, loc(p, n)])) as Record<N, WebGLUniformLocation | null>
  const u = { s: locs(simP, SIM_U), d: locs(dispP, DISP_U) }
  const quietBuf = new Float32Array(MAX_QUIET * 4)
  const capBuf = new Float32Array(MAX_QUIET)
  const stampBuf = new Float32Array(MAX_STAMPS * 4)
  const phosBuf = new Float32Array(tokens.phos.flat())

  let time = 0
  function render(dt: number) {
    time += dt
    const k = dt === 0 ? 1 : 1 - Math.exp(-dt / 0.18) // ~500 ms settle; static frames jump
    const next = { ...cur }
    for (const key of Object.keys(cur) as (keyof typeof cur)[]) next[key] = cur[key] + (target[key] - cur[key]) * k
    cur = next

    // lamp follows the mouse (full tier), stamps from taps/clicks
    if (full && pointer.active) {
      lamp.x += (pointer.x / cell - lamp.x) * Math.min(1, dt * 18)
      lamp.y += (pointer.y / cell - lamp.y) * Math.min(1, dt * 18)
      lamp.s = Math.min(1, lamp.s + dt * 3)
    } else lamp.s = Math.max(0, lamp.s - dt * 2)
    if (lamp.x < -1e3 && pointer.active) {
      lamp.x = pointer.x / cell
      lamp.y = pointer.y / cell
    }
    for (const d of pointer.downs.splice(0)) {
      stamps.push({ x: d.x / cell, y: d.y / cell, t0: time })
      if (stamps.length > MAX_STAMPS) stamps.shift()
    }

    // visible quiet rects in cells (top-left origin)
    const sy = scrollY
    let qn = 0
    for (const r of quiet) {
      if (qn >= MAX_QUIET) break
      if (r.y1 - sy < 0 || r.y0 - sy > cssH) continue
      capBuf[qn] = r.cap
      quietBuf.set([r.x0 / cell, (r.y0 - sy) / cell, r.x1 / cell, (r.y1 - sy) / cell], qn++ * 4)
    }
    stampBuf.fill(0)
    stamps.forEach((s, i) => {
      const age = time - s.t0
      if (age < 0.6) stampBuf.set([s.x, s.y, age, 1], i * 4)
    })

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
    gl.uniform3f(u.s.uLamp, lamp.x, lamp.y, lamp.s)
    gl.uniform4fv(u.s.uStamps, stampBuf)
    gl.uniform4fv(u.s.uQuiet, quietBuf)
    gl.uniform1fv(u.s.uQuietCap, capBuf)
    gl.uniform1i(u.s.uQuietN, qn)
    gl.uniform3f(u.s.uMaskInfo, maskH, sy / cell, maskH ? 1 : 0)
    gl.uniform1i(u.s.uOctaves, tier === 'lite' ? 1 : 3)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, maskTex)
    gl.uniform1i(u.s.uMask, 0)
    gl.drawArrays(gl.TRIANGLES, 0, 3)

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
    gl.uniform1f(u.d.uBend, bend)
    gl.uniform1f(u.d.uBloom, bloom)
    gl.uniform3f(u.d.uBg, ...tokens.bg)
    gl.uniform3fv(u.d.uPhos, phosBuf)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  // governor: step down fps, then DPR, then bloom/bend. Never changes the cell size.
  let acc = 0,
    frames = 0,
    fps = 0,
    slow = 0
  function govern(dt: number) {
    acc += dt
    frames++
    if (acc < 1) return
    fps = frames / acc
    const avgMs = (acc / frames) * 1000
    acc = 0
    frames = 0
    if (!full) return
    slow = avgMs > (1000 / fpsCap) * 1.25 && avgMs > 20 ? slow + 1 : 0
    if (slow < 2) return
    slow = 0
    if (fpsCap > 30) {
      fpsCap = 30
      ticker.setFps(tick, fpsCap)
    } else if (dpr > 1) {
      dpr = 1
      resize()
    } else if (bloom || bend) {
      bloom = 0
      bend = 0
    }
  }

  const tick: Tick = (_t, dt) => {
    render(dt)
    govern(dt)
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
    const w = canvas.width
    resize()
    measureQuiet()
    measureMask()
    if (w !== canvas.width) renderOnce()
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
  if (opts.animate) off = ticker.add(tick, { fps: fpsCap, priority: 10 })
  else {
    time = 4
    render(0)
  }

  const api: ScreenApi = {
    setProgram(p) {
      target = resolveProgram(p)
      renderOnce()
    },
    remeasure() {
      measureQuiet()
      measureMask()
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
    get fps() {
      return fps
    },
  }
  return api
}
