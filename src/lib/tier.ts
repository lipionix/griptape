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

function probeGl(): { ok: boolean; software: boolean; renderer: string } {
  try {
    const c = document.createElement('canvas')
    const gl = c.getContext('webgl2', { powerPreference: 'low-power' }) ?? c.getContext('webgl2')
    if (!gl) return { ok: false, software: false, renderer: 'none' }
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    const renderer = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER))
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return { ok: true, software: /swiftshader|llvmpipe|software|basic render/i.test(renderer), renderer }
  } catch {
    return { ok: false, software: false, renderer: 'error' }
  }
}

export function detectTier(fxPref: FxPref): TierInfo {
  const osReduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const gl = probeGl()
  const base = { webgl: gl.ok, softwareGl: gl.software, renderer: gl.renderer }
  if (fxPref === 'off') return { ...base, tier: 'static', reducedMotion: osReduced, webglAnim: false, reason: 'fx-off' }
  const forced = param('tier')
  if (forced === 'static')
    return { ...base, tier: 'static', reducedMotion: osReduced, webglAnim: false, reason: 'override' }
  if (forced === 'lite' || forced === 'full')
    return { ...base, tier: forced, reducedMotion: false, webglAnim: gl.ok, reason: 'override' }
  if (osReduced && fxPref !== 'on')
    return { ...base, tier: 'static', reducedMotion: true, webglAnim: false, reason: 'reduced-motion' }
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
  const saveData = Boolean(nav.connection?.saveData)
  if (!gl.ok) return { ...base, tier: 'lite', reducedMotion: false, webglAnim: false, reason: 'no-webgl2' }
  if (gl.software) return { ...base, tier: 'lite', reducedMotion: false, webglAnim: true, reason: 'software-gl' }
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
