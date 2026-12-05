/** Field "program": the look of the global field while a block is active. Plain data, no code. */

/** Vinyl groove rate 0..1. The field writes it; the record shelf reads it. */
export const groove = { rate: 0.5 }

/** Pointer law in the sim shader (D-53). `none` on the static tier. Order is the uniform index. */
const HANDS = ['none', 'lamp', 'ruler', 'tune', 'radar', 'groove', 'head', 'page', 'lens', 'weather', 'lock'] as const
export type Hand = (typeof HANDS)[number]

export const handIndex = (hand: Hand): number => HANDS.indexOf(hand)

const isHand = (v: unknown): v is Hand => typeof v === 'string' && (HANDS as readonly string[]).includes(v)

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
  /** Pointer law while this channel is centred. Off when the field is not animating. */
  hand?: Hand
}

const defaultProgram: Required<FieldProgram> = {
  noise: 0.7,
  scan: 0.25,
  rain: 0,
  rings: 0,
  level: 0.75,
  speed: 1,
  hand: 'none',
}

export const resolveProgram = (p: FieldProgram = {}): Required<FieldProgram> => ({
  ...defaultProgram,
  ...p,
  hand: isHand(p.hand) ? p.hand : defaultProgram.hand,
})

const WEIGHTS = ['noise', 'scan', 'rain', 'rings', 'level', 'speed'] as const

/** Move the numeric weights toward `target`. `hand` is a name and is not lerped. */
export function approachProgram(cur: Required<FieldProgram>, target: Required<FieldProgram>, k: number) {
  for (const key of WEIGHTS) cur[key] += (target[key] - cur[key]) * k
}
