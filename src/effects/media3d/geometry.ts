/** Low-poly meshes: unit box (36 verts) and disc (radius 1, height 1). Layout per vertex: pos3, normal3, uv2. */

export interface Mesh {
  first: number
  count: number
}

const FACES: [number[], number[], number[]][] = [
  // normal, u axis, v axis
  [
    [0, 0, 1],
    [1, 0, 0],
    [0, 1, 0],
  ],
  [
    [0, 0, -1],
    [-1, 0, 0],
    [0, 1, 0],
  ],
  [
    [1, 0, 0],
    [0, 0, -1],
    [0, 1, 0],
  ],
  [
    [-1, 0, 0],
    [0, 0, 1],
    [0, 1, 0],
  ],
  [
    [0, 1, 0],
    [1, 0, 0],
    [0, 0, -1],
  ],
  [
    [0, -1, 0],
    [1, 0, 0],
    [0, 0, 1],
  ],
]

function box(out: number[]) {
  for (const [n, u, v] of FACES)
    for (const [a, b] of [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 0],
      [1, 1],
      [0, 1],
    ] as const) {
      const p = [0, 1, 2].map((i) => 0.5 * (n[i] ?? 0) + (a - 0.5) * (u[i] ?? 0) + (b - 0.5) * (v[i] ?? 0))
      out.push(...p, ...n, a, b)
    }
}

/** Disc in the XY plane facing +Z; uv = local xy so length(uv) = radius 0..1. */
function disc(out: number[], seg: number) {
  for (let i = 0; i < seg; i++) {
    const a0 = (i / seg) * Math.PI * 2
    const a1 = ((i + 1) / seg) * Math.PI * 2
    const [x0, y0, x1, y1] = [Math.cos(a0), Math.sin(a0), Math.cos(a1), Math.sin(a1)]
    out.push(0, 0, 0.5, 0, 0, 1, 0, 0, x0, y0, 0.5, 0, 0, 1, x0, y0, x1, y1, 0.5, 0, 0, 1, x1, y1)
    out.push(0, 0, -0.5, 0, 0, -1, 0, 0, x1, y1, -0.5, 0, 0, -1, x1, y1, x0, y0, -0.5, 0, 0, -1, x0, y0)
    const nx = Math.cos((a0 + a1) / 2)
    const ny = Math.sin((a0 + a1) / 2)
    for (const [x, y, z] of [
      [x0, y0, -0.5],
      [x1, y1, -0.5],
      [x1, y1, 0.5],
      [x0, y0, -0.5],
      [x1, y1, 0.5],
      [x0, y0, 0.5],
    ] as const)
      out.push(x, y, z, nx, ny, 0, 1, 1)
  }
}

export function buildMeshes(): { data: Float32Array; box: Mesh; disc: Mesh } {
  const v: number[] = []
  box(v)
  const boxCount = v.length / 8
  disc(v, 22)
  return {
    data: new Float32Array(v),
    box: { first: 0, count: boxCount },
    disc: { first: boxCount, count: v.length / 8 - boxCount },
  }
}
