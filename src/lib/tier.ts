import type { FxPref } from './prefs'

/** Quality tier, decided once per page load. Override with ?tier=static|lite|full. */
export type Tier = 'static' | 'lite' | 'full'

export interface TierInfo {
  tier: Tier
  reducedMotion: boolean
  webgl: boolean
  webglAnim: boolean
  softwareGl: boolean
  renderer: string
  reason: string
}

const param = (k: string) => new URLSearchParams(location.search).get(k)

// Skip throwaway WebGL2 probe at boot: mountScreen() creates the sole real context and reports softwareGl.
export function detectTier(fxPref: FxPref): TierInfo {
  const osReduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const forced = param('tier')
  const hasGl = typeof WebGL2RenderingContext !== 'undefined'
  const base = { webgl: hasGl, softwareGl: false, renderer: 'pending' }
  if (fxPref === 'off')
    return { ...base, webgl: false, tier: 'static', reducedMotion: osReduced, webglAnim: false, reason: 'fx-off' }
  if (forced === 'static')
    return { ...base, webgl: false, tier: 'static', reducedMotion: osReduced, webglAnim: false, reason: 'override' }
  if (osReduced && fxPref !== 'on')
    return { ...base, webgl: false, tier: 'static', reducedMotion: true, webglAnim: false, reason: 'reduced-motion' }
  if (forced === 'lite' || forced === 'full')
    return { ...base, tier: forced, reducedMotion: false, webglAnim: hasGl, reason: 'override' }
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
  const saveData = Boolean(nav.connection?.saveData)
  if (!hasGl) return { ...base, tier: 'lite', reducedMotion: false, webglAnim: false, reason: 'no-webgl2' }
  if (saveData) return { ...base, tier: 'lite', reducedMotion: false, webglAnim: true, reason: 'save-data' }
  const weak =
    matchMedia('(pointer: coarse)').matches || (nav.deviceMemory ?? 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 4
  return {
    ...base,
    tier: weak ? 'lite' : 'full',
    reducedMotion: false,
    webglAnim: true,
    reason: weak ? 'weak-device' : 'default',
  }
}
