/** Contract between the field (src/gl/screen.ts) and effects that draw into it (e.g. media3d). Types only. */

/** Handed to a layer every field frame, with the cell-resolution sim framebuffer bound. */
export interface FieldView {
  gl: WebGL2RenderingContext
  /** Sim grid size in cells; cell (0,0) = viewport top-left. Viewport/scissor are yours to set. */
  gw: number
  gh: number
  /** CSS px per cell. */
  cell: number
  time: number
  dt: number
}

/** Writes levels (r = level / 4, g = 1 for signal red) into the sim target after the field pass, before display. */
export interface FieldLayer {
  draw(v: FieldView): void
}

export interface FieldHost {
  addLayer(layer: FieldLayer): () => void
  /** Short stepped VCR tear across the field (~0.4 s). No-op in static frames. */
  glitch(): void
}
