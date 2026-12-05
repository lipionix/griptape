/** Open a low-power WebGL2 context and report renderer + software-GL status. */
export function openGl(canvas: HTMLCanvasElement): {
  gl: WebGL2RenderingContext
  renderer: string
  softwareGl: boolean
} {
  const opts: WebGLContextAttributes = {
    antialias: false,
    alpha: false,
    depth: false,
    stencil: false,
    powerPreference: 'low-power',
    preserveDrawingBuffer: false,
  }
  const gl = canvas.getContext('webgl2', opts) ?? canvas.getContext('webgl2', { ...opts, powerPreference: 'default' })
  if (!gl) throw new Error('webgl2 unavailable')
  const dbg = gl.getExtension('WEBGL_debug_renderer_info')
  const renderer = String(dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER))
  const softwareGl = /swiftshader|llvmpipe|software|basic render/i.test(renderer)
  return { gl, renderer, softwareGl }
}

/** Small WebGL2 helpers shared by the field passes. */

/** Throws instead of returning null (WebGL object creation only fails on context loss). */
export function must<T>(value: T | null, what: string): T {
  if (value === null) throw new Error(`field: ${what} failed`)
  return value
}

export interface Rect {
  x0: number
  y0: number
  x1: number
  y1: number
  cap: number
} // css px, document space; cap = max field level inside

export function compile(gl: WebGL2RenderingContext, vs: string, fs: string): WebGLProgram {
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

/** Nearest-filtered, clamped 2D texture (RGBA8 or R8). */
export function makeTex(
  gl: WebGL2RenderingContext,
  w: number,
  h: number,
  data: ArrayBufferView | null,
  fmt: 'rgba' | 'r8',
) {
  const t = must(gl.createTexture(), 'createTexture')
  gl.bindTexture(gl.TEXTURE_2D, t)
  if (fmt === 'rgba') gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data)
  else gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, w, h, 0, gl.RED, gl.UNSIGNED_BYTE, data)
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST)
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)
  return t
}
