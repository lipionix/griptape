// Re-export split GLSL passes (sim + display) and uniform lists so screen.ts stays compact.
export { display, vert } from './display'
export { MAX_QUIET, MAX_STAMPS, sim } from './sim'

export const SIM_U = [
  'uGrid',
  'uTime',
  'uProg',
  'uProg2',
  'uLamp',
  'uHand',
  'uStamps',
  'uQuiet',
  'uQuietCap',
  'uQuietN',
  'uMask',
  'uMaskInfo',
  'uOctaves',
  'uIntro',
  'uPrev',
  'uPersist',
] as const

export const DISP_U = [
  'uSim',
  'uGrid',
  'uRes',
  'uDpr',
  'uCell',
  'uCrt',
  'uBend',
  'uBloom',
  'uBg',
  'uPhos',
  'uSignal',
  'uTape',
  'uDegauss',
  'uCyber',
  'uQuiet',
  'uQuietCap',
  'uQuietN',
] as const
