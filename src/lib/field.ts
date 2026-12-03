/** What effects may do with the live field (src/gl/screen.ts). Types only. */
export interface FieldHost {
  /** Short stepped VCR tear across the field (~0.4 s). No-op in static frames. */
  glitch(): void
}
