// Re-export split GLSL passes (sim + display) so screen.ts and marks.ts keep one import.
export { display, vert } from './display'
export { MAX_QUIET, MAX_STAMPS, sim } from './sim'
