/** Cell-resolution sim targets, ping-ponged so the sim can read last frame (phosphor persistence, W-03). */
import { makeTex, must } from './core'

export function createTargets(gl: WebGL2RenderingContext) {
  const fbo = must(gl.createFramebuffer(), 'createFramebuffer')
  let tex: WebGLTexture[] = []
  let cur = 0
  return {
    fbo,
    resize(gw: number, gh: number) {
      for (const t of tex) gl.deleteTexture(t)
      tex = [makeTex(gl, gw, gh, null, 'rgba'), makeTex(gl, gw, gh, null, 'rgba')]
    },
    /** Bind the framebuffer writing into this frame's texture. */
    bindWrite() {
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex[cur] ?? null, 0)
    },
    /** This frame's result (after the sim pass). */
    current: () => tex[cur] ?? null,
    /** Last frame's result. */
    previous: () => tex[1 - cur] ?? null,
    swap() {
      cur = 1 - cur
    },
  }
}
