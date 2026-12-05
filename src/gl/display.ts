import { MAX_QUIET } from './sim'

// Pass B (screen-resolution CRT display): barrel bend, LED cell lattice, chromatic fringe, bloom, scanlines,
// tape rewind/catch/tear + GPU static/blue-sync/tracking-bar, degauss coil wave, Relic/Blackwall, and GPU grain.
// Uniforms: uTape = (rewind, catch, tear, stepSeed24); uDegauss = 0..1; uCyber = (relic, blackwall).
export const vert = /* glsl */ `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`

export const display = /* glsl */ `#version 300 es
precision highp float;
uniform sampler2D uSim;
uniform vec2 uGrid;
uniform vec2 uRes;
uniform float uDpr;
uniform float uCell;
uniform float uCrt;
uniform float uBend;
uniform float uBloom;
uniform vec3 uBg;
uniform vec3 uPhos[4];
uniform vec3 uSignal;
uniform vec4 uTape;
uniform float uDegauss;
uniform vec2 uCyber;
uniform vec4 uQuiet[${MAX_QUIET}];
uniform float uQuietCap[${MAX_QUIET}];
uniform int uQuietN;
out vec4 o;

vec3 pal(float l) {
  if (l < 0.5) return uBg;
  if (l < 1.5) return uPhos[0];
  if (l < 2.5) return uPhos[1];
  if (l < 3.5) return uPhos[2];
  return uPhos[3];
}
float lvlAt(vec2 c) {
  if (c.x < 0.0 || c.y < 0.0 || c.x >= uGrid.x || c.y >= uGrid.y) return 0.0;
  return texelFetch(uSim, ivec2(int(c.x), int(uGrid.y - 1.0 - c.y)), 0).r * 4.0;
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;
  vec2 size = uRes / uDpr;
  vec2 cc = px / size * 2.0 - 1.0;
  float r2 = dot(cc, cc);
  vec2 bent = (cc * (1.0 + uBend * r2) / (1.0 + uBend)) * 0.5 + 0.5;
  vec2 edge = smoothstep(vec2(0.0), vec2(0.015), bent) * smoothstep(vec2(0.0), vec2(0.015), 1.0 - bent);
  vec2 p = bent * size;
  float rew = uTape.x;
  float rawTear = uTape.z;
  float tear = abs(rawTear);
  float tear2 = tear * tear;
  p.y += uTape.y * uCell * 10.0;
  if (tear > 0.0 || rew > 0.0) {
    float band = floor(p.y / (uCell * (rew > 0.0 ? 2.0 : 2.5)));
    float h = fract(sin(dot(vec2(band, uTape.w), vec2(12.9898, 78.233))) * 43758.5453);
    p.x += step(0.54, h) * (h - 0.77) * (rawTear > 0.0 ? 14.0 : 7.0) * uCell * tear2;
    p.x += step(1.0 - 0.4 * rew, h) * (h - 0.5) * 16.0 * uCell * rew;
    if (p.y > size.y * 0.955) p.x += (h - 0.5) * uCell * 8.0 * rew;
  }
  if (uDegauss > 0.0) {
    float wave = sin(p.y * 0.038 + uTape.w * 1.8) * cos(r2 * 3.0 - uTape.w * 0.7);
    p.x += wave * uCell * 4.5 * uDegauss;
    p.y += sin(p.x * 0.025 + uTape.w) * uCell * 1.6 * uDegauss;
  }
  if (uCyber.x > 0.0) {
    float rBand = floor(p.y / (uCell * 2.0));
    float rh = fract(sin(dot(vec2(rBand, uTape.w * 1.3), vec2(12.9898, 78.233))) * 43758.5453);
    p.x += step(0.55, rh) * (rh - 0.77) * 14.0 * uCell * uCyber.x;
  }
  vec2 cellF = p / uCell;
  vec2 cid = floor(cellF);
  vec2 f = fract(cellF);

  float l = lvlAt(cid);
  for (int k = 1; k <= 4; k++) {
    if (rew <= 0.0) break;
    l = max(l, floor(lvlAt(cid - vec2(float(k), 0.0)) * (1.0 - float(k) * 0.2) * rew + 0.5));
  }
  for (int i = 0; i < ${MAX_QUIET}; i++) {
    if (i >= uQuietN) break;
    vec4 qr = uQuiet[i];
    if (px.x >= qr.x && px.x <= qr.z && px.y >= qr.y && px.y <= qr.w) l = min(l, uQuietCap[i]);
  }
  vec3 col = pal(l);

  float gap = 1.0 / uCell;
  float inside = step(gap, f.x) * step(gap, f.y);
  col = mix(uBg, col, mix(1.0, 0.25 + 0.75 * inside, 0.85 * step(0.5, l)));

  float split = uDegauss + uCyber.x * 1.35 + (rawTear > 0.0 ? tear2 * 0.65 : 0.0);
  if (l < 2.5 || split > 0.05) {
    float fr = uCrt + split * 5.5;
    float lr = lvlAt(floor((p + vec2(fr, 0.0)) / uCell));
    float lb = lvlAt(floor((p - vec2(fr, 0.0)) / uCell));
    float strength = uCrt + split * 0.9;
    if (lr >= 2.5) col += vec3(0.85, 0.08, 0.12) * 0.45 * strength;
    if (lb >= 2.5) col += vec3(0.08, 0.35, 0.85) * 0.40 * strength;
    col += uPhos[2] * 0.1 * uDegauss;
  }
  if (rawTear > 0.0) {
    float burst = smoothstep(0.66, 0.96, rawTear);
    if (burst > 0.0) {
      float sh = fract(sin(dot(cid + uTape.w * 11.0, vec2(12.9898, 78.233))) * 43758.5453);
      col = mix(col, uPhos[2], step(0.76, sh) * burst * 0.38);
      float blueSync = step(0.80, rawTear) * step(rawTear, 0.92);
      col = mix(col, vec3(0.08, 0.22, 1.0), blueSync * 0.24);
    }
    float barY = (1.0 - rawTear) * 1.55;
    float bar = smoothstep(0.055, 0.0, abs(bent.y - barY)) * smoothstep(0.28, 0.55, rawTear);
    col += uPhos[2] * bar * 0.18;
  }
  if (uCyber.y > 0.0) {
    float waveR = (1.0 - uCyber.y) * 1.8;
    float ring = smoothstep(0.32, 0.0, abs(length(cc) - waveR));
    float bh = fract(sin(dot(cid + uTape.w * 3.0, vec2(41.1, 289.7))) * 43758.5453);
    float crack = step(0.68 - ring * 0.35, bh) * uCyber.y;
    col = mix(col, uSignal * (0.55 + 0.45 * ring), clamp(crack * 0.85, 0.0, 0.85));
  }
  if (uCyber.x > 0.0) {
    col += uSignal * smoothstep(0.35, 1.35, r2) * uCyber.x * 0.42;
  }

  if (uBloom > 0.0) {
    float g = max(l - 2.0, 0.0)
      + 0.5 * (max(lvlAt(cid + vec2(1.0, 0.0)) - 2.0, 0.0) + max(lvlAt(cid + vec2(-1.0, 0.0)) - 2.0, 0.0)
             + max(lvlAt(cid + vec2(0.0, 1.0)) - 2.0, 0.0) + max(lvlAt(cid + vec2(0.0, -1.0)) - 2.0, 0.0))
      + 0.25 * (max(lvlAt(cid + vec2(1.0, 1.0)) - 2.0, 0.0) + max(lvlAt(cid + vec2(-1.0, 1.0)) - 2.0, 0.0)
              + max(lvlAt(cid + vec2(1.0, -1.0)) - 2.0, 0.0) + max(lvlAt(cid + vec2(-1.0, -1.0)) - 2.0, 0.0));
    col += uPhos[2] * g * 0.055 * uBloom;
  }

  float sl = step(2.0, mod(px.y, 3.0));
  col *= 1.0 - 0.32 * uCrt * sl;
  float gr = fract(sin(dot(floor(px * 0.5) + uTape.w * 7.0, vec2(12.9898, 78.233))) * 43758.5453);
  col += (gr - 0.5) * 0.028 * uCrt;
  float vig = smoothstep(0.55, 1.45, r2);
  col *= 1.0 - 0.55 * uCrt * vig;
  col *= edge.x * edge.y;
  o = vec4(col, 1.0);
}`
