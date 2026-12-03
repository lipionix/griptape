/** Field "program": the look of the global field while a block is active. Plain data, no code. */
export interface FieldProgram {
  /** drifting noise amount 0..1 */
  noise?: number
  /** horizontal scan bar amount 0..1 */
  scan?: number
  /** falling rain cells amount 0..1 */
  rain?: number
  /** radar rings from the centre amount 0..1 */
  rings?: number
  /** overall brightness 0..1 */
  level?: number
  /** animation speed multiplier, 1 = default */
  speed?: number
}

const defaultProgram: Required<FieldProgram> = {
  noise: 0.7,
  scan: 0.25,
  rain: 0,
  rings: 0,
  level: 0.75,
  speed: 1,
}

export const resolveProgram = (p: FieldProgram = {}): Required<FieldProgram> => ({ ...defaultProgram, ...p })

/** W-06: a deterministic "tape" look per cassette, from its id hash (0..1). `signal` tapes get louder rings. */
export function programFromSeed(seed: number, signal = false): FieldProgram {
  const r = (k: number) => (Math.sin(seed * 9301 + k * 49297) * 0.5 + 0.5) % 1
  return {
    noise: 0.3 + r(1) * 0.6,
    scan: r(2) * 0.8,
    rain: r(3) > 0.5 ? r(4) : 0,
    rings: signal ? 0.9 : r(5) > 0.6 ? r(6) * 0.7 : 0,
    level: 0.7 + r(7) * 0.3,
    speed: 0.6 + r(8) * 1.4,
  }
}
