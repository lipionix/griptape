/** Quality tier, decided once per page load. Override with ?tier=static|lite|full. */
export type Tier = 'static' | 'lite' | 'full'

export interface TierInfo {
  tier: Tier
  reducedMotion: boolean
  webgl: boolean
  reason: string
}

const param = (k: string) => new URLSearchParams(location.search).get(k)

function probeGl(): { ok: boolean; software: boolean } {
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    if (!gl) return { ok: false, software: false }
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    const name = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER))
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return { ok: true, software: /swiftshader|llvmpipe|software|basic render/i.test(name) }
  } catch {
    return { ok: false, software: false }
  }
}

export function detectTier(fxOn: boolean): TierInfo {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
  const gl = probeGl()
  if (!fxOn) return { tier: 'static', reducedMotion, webgl: gl.ok, reason: 'fx-off' } // the visitor's choice beats ?tier=
  const forced = param('tier')
  if (forced === 'static' || forced === 'lite' || forced === 'full')
    return { tier: gl.ok ? forced : 'static', reducedMotion, webgl: gl.ok, reason: 'override' }
  if (!gl.ok || gl.software)
    return { tier: 'static', reducedMotion, webgl: gl.ok, reason: gl.ok ? 'software-gl' : 'no-webgl2' }
  if (reducedMotion) return { tier: 'static', reducedMotion, webgl: true, reason: 'reduced-motion' }
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
  if (nav.connection?.saveData) return { tier: 'static', reducedMotion, webgl: true, reason: 'save-data' }
  const weak =
    matchMedia('(pointer: coarse)').matches || (nav.deviceMemory ?? 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 4
  return { tier: weak ? 'lite' : 'full', reducedMotion, webgl: true, reason: weak ? 'weak-device' : 'default' }
}
