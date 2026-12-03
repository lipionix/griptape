/** Draws media objects into the field's sim target, one perspective viewport per DOM slot. */
import type { FieldView } from '../../lib/field'
import { bayer8 } from '../../lib/glsl'
import { buildMeshes, type Mesh } from './geometry'
import { chain, type M4, perspective, rot, scale, translate } from './mat'

export type Kind = 'vhs' | 'vinyl' | 'book'
/** Animated state of one object: hover h, select s (0..1), pointer tilt tx/ty (-1..1), disc spin (rad). */
export interface Pose {
  kind: Kind
  h: number
  s: number
  tx: number
  ty: number
  spin: number
  /** seconds, for the idle sway */
  t: number
  signal: boolean
  seed: number
}
interface Part {
  mesh: 'box' | 'disc'
  m: M4
  alb: number
  pat: number // 0 plain, 1 sticker (text lines), 2 record grooves + centre label, 3 tape hub (spokes)
  sig: boolean
}

const VERT = /* glsl */ `#version 300 es
in vec3 aPos; in vec3 aNor; in vec2 aUv;
uniform mat4 uP; uniform mat4 uM;
out vec3 vN; out vec2 vUv;
void main() { vN = mat3(uM) * aNor; vUv = aUv; gl_Position = uP * uM * vec4(aPos, 1.0); }`

const FRAG = /* glsl */ `#version 300 es
precision highp float;
in vec3 vN; in vec2 vUv;
uniform float uAlb; uniform int uPat; uniform float uSeed; uniform float uSig;
out vec4 o;
${bayer8}
void main() {
  float l = max(dot(normalize(vN), normalize(vec3(-0.45, 0.6, 0.75))), 0.0);
  float a = uAlb * (0.3 + 0.7 * l);
  // fake bevel: a lit rim on box faces keeps silhouettes readable at cell resolution
  float e = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
  if (uPat < 2 && e < 0.045) a = max(a, 0.22 + 0.6 * uAlb * l);
  if (uPat == 1) {
    float row = floor(vUv.y * 4.0);
    float len = row > 1.5 ? 0.88 : 0.45 + 0.4 * fract(uSeed * 7.31);
    if ((row == 1.0 || row == 2.0) && vUv.x > 0.1 && vUv.x < len && fract(vUv.y * 4.0) > 0.3) a *= 0.2;
  } else if (uPat == 2) {
    float r = length(vUv);
    a *= r < 0.34 ? 3.0 : 0.75 + 0.25 * step(0.5, fract(r * 9.0));
  } else if (uPat == 3) {
    float r = length(vUv);
    a *= r < 0.3 ? 0.1 : r > 0.75 ? 1.0 : 0.25 + 0.75 * step(0.5, fract(atan(vUv.y, vUv.x) * 0.9549));
  }
  float lvl = floor(clamp(a, 0.0, 1.0) * 4.0 + bayer8(gl_FragCoord.xy) * 0.999);
  o = vec4(lvl / 4.0, uSig * step(0.5, lvl), 0.0, 1.0);
}`

const mix = (a: number, b: number, t: number) => a + (b - a) * t

function parts(p: Pose): Part[] {
  const st = (m: M4, alb = 1): Part => ({ mesh: 'box', m, alb, pat: 1, sig: p.signal })
  const box = (m: M4, alb: number): Part => ({ mesh: 'box', m, alb, pat: 0, sig: false })
  const rest = { vhs: -0.55, vinyl: -0.35, book: 0.5 }[p.kind]
  const face = { vhs: 0, vinyl: 0, book: 0.15 }[p.kind]
  const sway = Math.sin(p.t * 0.6 + p.seed * 6.28) * 0.05 * (1 - p.s)
  const base = chain(
    translate(p.kind === 'vinyl' ? -0.4 * p.s : 0, 0.12 * p.h + Math.sin(p.t * 0.9 + p.seed * 9) * 0.02, 0.4 * p.s),
    rot(1, mix(rest, face, p.s) + sway + p.tx * 0.3 * p.h),
    rot(0, 0.12 - p.ty * 0.2 * p.h),
  )
  const at = (...ms: M4[]) => chain(base, ...ms)
  if (p.kind === 'vhs')
    return [
      box(at(scale(1.9, 1.05, 0.26)), 0.34),
      st(at(translate(-0.1, 0.2, 0.135), scale(1.3, 0.42, 0.012))),
      box(at(translate(0, -0.24, 0.135), scale(0.9, 0.3, 0.012)), 0.05),
      ...[-0.25, 0.25].map(
        (x): Part => ({
          mesh: 'disc',
          m: at(translate(x, -0.24, 0.145), rot(2, p.spin), scale(0.13, 0.13, 0.01)),
          alb: 0.9,
          pat: 3,
          sig: false,
        }),
      ),
    ]
  if (p.kind === 'vinyl')
    return [
      {
        mesh: 'disc',
        m: at(translate(0.12 + 0.8 * p.s, 0, -0.045), rot(2, p.spin), scale(0.74, 0.74, 0.02)),
        alb: 0.3,
        pat: 2,
        sig: false,
      },
      box(at(scale(1.6, 1.6, 0.05)), 0.5),
      st(at(translate(-0.32, 0.52, 0.03), scale(0.8, 0.34, 0.01))),
    ]
  const hinge = at(translate(-0.55, 0, 0.125), rot(1, -1.9 * p.s), translate(0.55, 0, 0))
  return [
    box(at(translate(0, 0, -0.125), scale(1.1, 1.5, 0.03)), 0.36),
    box(at(translate(0.02, 0, 0), scale(1.04, 1.44, 0.22)), 0.85),
    box(at(translate(-0.56, 0, 0), scale(0.03, 1.5, 0.28)), 0.36),
    box(chain(hinge, scale(1.1, 1.5, 0.03)), 0.36),
    st(chain(hinge, translate(0, 0.25, 0.02), scale(0.8, 0.36, 0.01))),
  ]
}

export function createRenderer(gl: WebGL2RenderingContext) {
  const prog = gl.createProgram()
  for (const [type, src] of [
    [gl.VERTEX_SHADER, VERT],
    [gl.FRAGMENT_SHADER, FRAG],
  ] as const) {
    const sh = gl.createShader(type)
    if (!sh) throw new Error('media3d: createShader')
    gl.shaderSource(sh, src)
    gl.compileShader(sh)
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(`media3d: ${gl.getShaderInfoLog(sh)}`)
    gl.attachShader(prog, sh)
  }
  for (const [i, n] of ['aPos', 'aNor', 'aUv'].entries()) gl.bindAttribLocation(prog, i, n)
  gl.linkProgram(prog)
  const u = (n: string) => gl.getUniformLocation(prog, n)
  const U = { p: u('uP'), m: u('uM'), alb: u('uAlb'), pat: u('uPat'), seed: u('uSeed'), sig: u('uSig') }
  const meshes = buildMeshes()
  const vao = gl.createVertexArray()
  gl.bindVertexArray(vao)
  const vbo = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo)
  gl.bufferData(gl.ARRAY_BUFFER, meshes.data, gl.STATIC_DRAW)
  for (const [i, n, off] of [
    [0, 3, 0],
    [1, 3, 12],
    [2, 2, 24],
  ] as const) {
    gl.enableVertexAttribArray(i)
    gl.vertexAttribPointer(i, n, gl.FLOAT, false, 32, off)
  }
  gl.bindVertexArray(null)
  const depth = gl.createRenderbuffer()
  let dw = 0
  let dh = 0

  return {
    gl,
    /** slots: rects in CSS px (viewport space) paired with poses. */
    draw(v: FieldView, objects: { rect: DOMRect; pose: Pose }[]) {
      if (!objects.length) return
      if (dw !== v.gw || dh !== v.gh) {
        dw = v.gw
        dh = v.gh
        gl.bindRenderbuffer(gl.RENDERBUFFER, depth)
        gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, dw, dh)
      }
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth)
      gl.useProgram(prog)
      gl.bindVertexArray(vao)
      gl.enable(gl.DEPTH_TEST)
      gl.enable(gl.SCISSOR_TEST)
      gl.enable(gl.CULL_FACE)
      for (const { rect: r, pose } of objects) {
        const x = Math.round(r.left / v.cell)
        const w = Math.round(r.width / v.cell)
        const h = Math.round(r.height / v.cell)
        const y = v.gh - Math.round(r.top / v.cell) - h
        if (w < 4 || h < 4 || y + h < 0 || y > v.gh) continue
        gl.viewport(x, y, w, h)
        gl.scissor(x, y, w, h)
        gl.clear(gl.DEPTH_BUFFER_BIT)
        gl.uniformMatrix4fv(U.p, false, chain(perspective(0.3, w / h, 0.1, 30), translate(0, 0, -7.9)))
        gl.uniform1f(U.seed, pose.seed)
        for (const part of parts(pose)) {
          const mesh: Mesh = meshes[part.mesh]
          gl.uniformMatrix4fv(U.m, false, part.m)
          gl.uniform1f(U.alb, part.alb)
          gl.uniform1i(U.pat, part.pat)
          gl.uniform1f(U.sig, part.sig ? 1 : 0)
          gl.drawArrays(gl.TRIANGLES, mesh.first, mesh.count)
        }
      }
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, null)
    },
    dispose() {
      gl.deleteProgram(prog)
      gl.deleteBuffer(vbo)
      gl.deleteVertexArray(vao)
      gl.deleteRenderbuffer(depth)
    },
  }
}
