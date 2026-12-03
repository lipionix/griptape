import { makeTex } from './core'
import { rasterGlyphMask } from './measure'

export function createGlyphMask(gl: WebGL2RenderingContext) {
  let w = 1,
    h = 1
  let texture = makeTex(gl, w, h, new Uint8Array([0]), 'r8')
  let dirty = true
  return {
    invalidate() {
      dirty = true
    },
    update(width: number, height: number) {
      if (!dirty) return
      const data = rasterGlyphMask(width, height)
      gl.activeTexture(gl.TEXTURE2)
      if (width !== w || height !== h) {
        gl.deleteTexture(texture)
        texture = makeTex(gl, width, height, data, 'r8')
        w = width
        h = height
      } else {
        gl.bindTexture(gl.TEXTURE_2D, texture)
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, gl.RED, gl.UNSIGNED_BYTE, data)
      }
      dirty = false
    },
    bind() {
      gl.activeTexture(gl.TEXTURE2)
      gl.bindTexture(gl.TEXTURE_2D, texture)
    },
  }
}
