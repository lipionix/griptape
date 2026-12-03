/** Minimal column-major mat4 helpers (only what the shelf needs). */
export type M4 = Float32Array

export const ident = (): M4 => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1])

export function mul(a: M4, b: M4): M4 {
  const o = new Float32Array(16)
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++) {
      let s = 0
      for (let k = 0; k < 4; k++) s += (a[k * 4 + r] ?? 0) * (b[c * 4 + k] ?? 0)
      o[c * 4 + r] = s
    }
  return o
}

export function perspective(fovY: number, aspect: number, near: number, far: number): M4 {
  const f = 1 / Math.tan(fovY / 2)
  const o = new Float32Array(16)
  o[0] = f / aspect
  o[5] = f
  o[10] = (far + near) / (near - far)
  o[11] = -1
  o[14] = (2 * far * near) / (near - far)
  return o
}

export function translate(x: number, y: number, z: number): M4 {
  const o = ident()
  o[12] = x
  o[13] = y
  o[14] = z
  return o
}

export function scale(x: number, y: number, z: number): M4 {
  const o = ident()
  o[0] = x
  o[5] = y
  o[10] = z
  return o
}

/** Rotation about the X (0), Y (1) or Z (2) axis, radians. */
export function rot(axis: 0 | 1 | 2, a: number): M4 {
  const o = ident()
  const c = Math.cos(a)
  const s = Math.sin(a)
  const [i, j] = axis === 0 ? [1, 2] : axis === 1 ? [2, 0] : [0, 1]
  o[i * 5] = c
  o[j * 5] = c
  o[i * 4 + j] = s
  o[j * 4 + i] = -s
  return o
}

/** a * b * c * ... (applied right to left). */
export const chain = (...ms: M4[]): M4 => ms.reduce((acc, m) => mul(acc, m), ident())
