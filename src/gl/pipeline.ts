/** WebGL2 pass compiler and uniform binder for the global CRT field (Pass A sim -> Pass B display). */
import type { resolveProgram } from '../lib/program'
import type { Tokens } from '../lib/tokens'
import { compile } from './core'
import type { Quality } from './governor'
import { DISP_U, display, SIM_U, sim, vert } from './shaders'

type ResolvedProgram = ReturnType<typeof resolveProgram>

export interface SimDraw {
  gw: number
  gh: number
  time: number
  animate: boolean
  cur: ResolvedProgram
  lamp: { x: number; y: number; s: number }
  handU: readonly [number, number, number, number]
  stampBuf: Float32Array
  intro: number
  quietBuf: Float32Array
  capBuf: Float32Array
  qn: number
  maskH: number
  scrollCell: number
  octaves: number
  maskTex: WebGLTexture | null
  prevTex: WebGLTexture | null
  persist: number
}

export interface DisplayDraw {
  gw: number
  gh: number
  width: number
  height: number
  cssW: number
  cell: number
  tokens: Tokens
  phosBuf: Float32Array
  q: Quality
  simTex: WebGLTexture | null
  tapeOut: Float32Array
  degauss: number
  cyber: Float32Array
  quietPxBuf: Float32Array
  capBuf: Float32Array
  qn: number
}

export function createPipeline(gl: WebGL2RenderingContext) {
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1) // R8 rows are not 4-byte aligned
  const simP = compile(gl, vert, sim)
  const dispP = compile(gl, vert, display)
  const locs = <N extends string>(p: WebGLProgram, names: readonly N[]) =>
    Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(p, n)])) as Record<N, WebGLUniformLocation | null>
  const u = { s: locs(simP, SIM_U), d: locs(dispP, DISP_U) }

  const vbo = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)

  return {
    drawSim(p: SimDraw) {
      gl.viewport(0, 0, p.gw, p.gh)
      gl.useProgram(simP)
      gl.uniform2f(u.s.uGrid, p.gw, p.gh)
      gl.uniform1f(u.s.uTime, p.time)
      const still = !p.animate
      gl.uniform4f(u.s.uProg, p.cur.noise, still ? 0 : p.cur.scan, still ? 0 : p.cur.rain, p.cur.rings)
      gl.uniform2f(u.s.uProg2, p.cur.level, p.cur.speed)
      gl.uniform3f(u.s.uLamp, p.lamp.x, p.lamp.y, p.lamp.s)
      gl.uniform4f(u.s.uHand, p.handU[0], p.handU[1], p.handU[2], p.handU[3])
      gl.uniform4fv(u.s.uStamps, p.stampBuf)
      gl.uniform1f(u.s.uIntro, p.intro)
      gl.uniform4fv(u.s.uQuiet, p.quietBuf)
      gl.uniform1fv(u.s.uQuietCap, p.capBuf)
      gl.uniform1i(u.s.uQuietN, p.qn)
      gl.uniform3f(u.s.uMaskInfo, p.maskH, p.scrollCell, p.maskH ? 1 : 0)
      gl.uniform1i(u.s.uOctaves, p.octaves)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, p.maskTex)
      gl.uniform1i(u.s.uMask, 0)
      gl.activeTexture(gl.TEXTURE1)
      gl.bindTexture(gl.TEXTURE_2D, p.prevTex)
      gl.uniform1i(u.s.uPrev, 1)
      gl.uniform1f(u.s.uPersist, p.persist)
      gl.activeTexture(gl.TEXTURE0)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    drawDisplay(p: DisplayDraw) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.viewport(0, 0, p.width, p.height)
      gl.useProgram(dispP)
      gl.bindTexture(gl.TEXTURE_2D, p.simTex)
      gl.uniform1i(u.d.uSim, 0)
      gl.uniform2f(u.d.uGrid, p.gw, p.gh)
      gl.uniform2f(u.d.uRes, p.width, p.height)
      gl.uniform1f(u.d.uDpr, p.width / p.cssW)
      gl.uniform1f(u.d.uCell, p.cell)
      gl.uniform1f(u.d.uCrt, p.tokens.crt)
      gl.uniform1f(u.d.uBend, p.q.bend)
      gl.uniform1f(u.d.uBloom, p.q.bloom)
      gl.uniform3f(u.d.uBg, ...p.tokens.bg)
      gl.uniform3fv(u.d.uPhos, p.phosBuf)
      gl.uniform3f(u.d.uSignal, ...p.tokens.signal)
      gl.uniform4fv(u.d.uTape, p.tapeOut)
      gl.uniform1f(u.d.uDegauss, p.degauss)
      gl.uniform2fv(u.d.uCyber, p.cyber)
      gl.uniform4fv(u.d.uQuiet, p.quietPxBuf)
      gl.uniform1fv(u.d.uQuietCap, p.capBuf)
      gl.uniform1i(u.d.uQuietN, p.qn)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
  }
}
