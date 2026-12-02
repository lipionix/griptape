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

export const defaultProgram: Required<FieldProgram> = {
  noise: 0.7,
  scan: 0.25,
  rain: 0,
  rings: 0,
  level: 0.75,
  speed: 1,
}

export const resolveProgram = (p: FieldProgram = {}): Required<FieldProgram> => ({ ...defaultProgram, ...p })
