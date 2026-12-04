// Pass A (cell-resolution simulation): 10 distinct channel field worlds + 2D wave state + Bayer8 dither.
import { bayer8 } from '../lib/glsl'

export const MAX_QUIET = 16
export const MAX_STAMPS = 8

export const sim = /* glsl */ `#version 300 es
precision highp float;
uniform vec2 uGrid;
uniform float uTime;
uniform vec4 uProg;          // noise, scan, rain, rings
uniform vec2 uProg2;         // level, speed
uniform vec3 uLamp;          // x, y (cells, top-left), strength
uniform vec4 uHand;          // mode (0..10), amount, param, lock
uniform vec4 uStamps[${MAX_STAMPS}];
uniform vec4 uQuiet[${MAX_QUIET}];
uniform float uQuietCap[${MAX_QUIET}];
uniform int uQuietN;
uniform sampler2D uMask;
uniform vec3 uMaskInfo;      // mask height in cells, scroll offset, on
uniform int uOctaves;
uniform float uIntro;
uniform sampler2D uPrev;     // r: shown, g: wave cur, b: base, a: wave prev
uniform float uPersist;
out vec4 o;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.55;
  for (int i = 0; i < 3; i++) { if (i >= uOctaves) break; v += a * vnoise(p); p = p * 2.03 + 17.1; a *= 0.5; }
  return v / (uOctaves == 1 ? 0.55 : uOctaves == 2 ? 0.825 : 0.9625);
}
${bayer8}
float rectDist(vec2 p, vec4 r) { vec2 d = max(max(r.xy - p, p - r.zw), 0.0); return length(d); }

void main() {
  ivec2 fc = ivec2(gl_FragCoord.xy);
  vec2 cell = vec2(float(fc.x), uGrid.y - 1.0 - float(fc.y));
  int mode = int(floor(uHand.x + 0.5));
  float amt = uHand.y;
  float t = uTime * uProg2.y;
  float v = 0.0;

  // 2D rubber-sheet wave state in .g (cur) and .a (prev), active on hero (mode 1)
  vec4 prev = texelFetch(uPrev, fc, 0);
  float hCur = 0.5;
  float hPrev = 0.5;
  if (mode == 1 && uPersist > 0.0) {
    float c0 = prev.g - 0.5;
    float p0 = prev.a - 0.5;
    float l = texelFetch(uPrev, clamp(fc + ivec2(-1, 0), ivec2(0), ivec2(uGrid) - 1), 0).g - 0.5;
    float r = texelFetch(uPrev, clamp(fc + ivec2(1, 0), ivec2(0), ivec2(uGrid) - 1), 0).g - 0.5;
    float u = texelFetch(uPrev, clamp(fc + ivec2(0, 1), ivec2(0), ivec2(uGrid) - 1), 0).g - 0.5;
    float d = texelFetch(uPrev, clamp(fc + ivec2(0, -1), ivec2(0), ivec2(uGrid) - 1), 0).g - 0.5;
    float lap = (l + r + u + d) * 0.25 - c0;
    float next = (c0 * 1.94 - p0 * 0.94 + lap * 0.48) * 0.965;
    if (uLamp.z > 0.05) {
      float ld = length(cell - uLamp.xy);
      next += exp(-ld * ld * 0.06) * 0.16 * uLamp.z;
    }
    hPrev = prev.g;
    hCur = clamp(next + 0.5, 0.0, 1.0);
    float slope = (r - l) * 2.8 + (u - d) * 2.2;
    v += amt * max(0.0, slope * 0.85 + abs(next) * 2.4);
  }

  // Pattern coordinate (bent by lens in mode 8, sheared by VCR head in mode 6)
  vec2 p = cell;
  float einstein = 0.0;
  if (mode == 8) {
    vec2 center = uLamp.z > 0.05 ? uLamp.xy : uGrid * vec2(0.72, 0.5);
    vec2 d = cell - center;
    float r = length(d);
    float a = atan(d.y, d.x);
    float E = 11.0 + 1.4 * (sin(3.0 * a + t * 0.8) * 0.6 + sin(5.0 * a - t * 0.55) * 0.4);
    float reach = 34.0;
    if (r > 0.5 && r < reach) {
      float b = r - (E * E) / r;
      float k = clamp(b / r, 0.08, 1.4);
      k = mix(1.0, k, amt * smoothstep(reach, E * 1.15, r));
      p = center + d * k;
    }
    einstein = amt * smoothstep(2.2, 0.0, abs(r - E)) * 0.95;
    if (r < E * 0.72) einstein = -1.0; // event horizon
  }
  if (mode == 6 && uLamp.z > 0.05) {
    p.x += smoothstep(3.0, 0.0, abs(cell.y - uLamp.y)) * amt * 8.0;
  }

  // Shared ambient cloud base (stronger dynamic range so open areas reach phos-1..phos-3)
  float n = fbm(p * vec2(0.042, 0.056) + vec2(t * 0.06, -t * 0.025));
  float noiseTerm = uProg.x * smoothstep(0.36, 0.86, n) * 1.15;
  if (mode == 10) noiseTerm *= 1.0 - uHand.w * 0.85;
  v += noiseTerm;

  // Mode 1 (Hero): broadcast corner calibration crosshairs + wide lamp
  if (mode == 1) {
    vec2 c1 = abs(cell - vec2(12.0, 12.0));
    vec2 c2 = abs(cell - vec2(uGrid.x - 13.0, uGrid.y - 13.0));
    float cross1 = max(step(c1.x, 0.5) * step(c1.y, 4.0), step(c1.y, 0.5) * step(c1.x, 4.0));
    float cross2 = max(step(c2.x, 0.5) * step(c2.y, 4.0), step(c2.y, 0.5) * step(c2.x, 4.0));
    v += amt * max(cross1, cross2) * 0.65;
  }

  // Mode 2 (Education): architectural vernier scale rails + sine carrier wave + caliper needle
  if (mode == 2) {
    float yMid = uGrid.y * 0.52;
    float rail = step(abs(cell.y - yMid), 0.5) * 0.45;
    float major = step(mod(cell.x, 12.0), 0.8) * step(abs(cell.y - yMid), 3.5) * 0.5;
    float minor = step(mod(cell.x, 3.0), 0.6) * step(abs(cell.y - yMid), 1.5) * 0.28;
    float waveY = uGrid.y * 0.78 + sin(cell.x * 0.09 + t * 0.9) * 5.0;
    float wave = smoothstep(1.3, 0.0, abs(cell.y - waveY)) * 0.55;
    float cal = uLamp.z > 0.05 ? step(abs(cell.x - uLamp.x), 0.6) * 0.55 : 0.0;
    v += amt * (max(max(rail, major), minor) + wave + cal);
  }

  // Mode 3 (Learning): interactive tuner with 3 signal waveforms (0: bus, 1: wave, 2: pulse)
  if (mode == 3) {
    float tunedY = uHand.z > 0.5 ? uHand.z : uGrid.y * 0.5;
    float res = smoothstep(8.0, 0.0, abs(cell.y - tunedY));
    int wMode = int(floor(uHand.w + 0.5));
    if (wMode == 1) {
      float wy = tunedY + sin(cell.x * 0.11 - t * 3.2) * 7.0 * (0.4 + res * 0.6);
      float wy2 = tunedY + cos(cell.x * 0.06 + t * 2.1) * 14.0;
      v += amt * (smoothstep(1.4, 0.0, abs(cell.y - wy)) * 0.85 + smoothstep(1.3, 0.0, abs(cell.y - wy2)) * 0.4);
    } else if (wMode == 2) {
      float col = floor(cell.x / 4.0);
      float h = 6.0 + hash(vec2(col, floor(t * 6.0))) * 16.0;
      float bar = step(abs(cell.y - tunedY), h * (0.35 + 0.65 * res)) * step(mod(cell.x, 4.0), 1.8);
      v += amt * bar * (0.32 + 0.52 * res);
    } else {
      float row = floor(cell.y / 4.0);
      float lane = hash(vec2(row, 9.7));
      float speed = (lane > 0.5 ? 1.0 : -1.0) * (8.0 + lane * 14.0);
      float pkt = fract((cell.x + t * speed) * 0.04 + lane * 7.0);
      float bus = step(abs(mod(cell.y, 4.0) - 1.5), 0.5) * step(0.76, pkt) * 0.48;
      float peak = res * (0.36 + 0.35 * step(0.48, fract((cell.x - t * 20.0) * 0.08)));
      v += amt * (bus + peak);
    }
  }

  // Mode 4 (Life): topographic elevation contour lines + rotating sonar sweep from pointer
  if (mode == 4) {
    float elev = fbm(p * 0.032 + vec2(t * 0.02, t * 0.014));
    float iso = smoothstep(0.11, 0.0, abs(fract(elev * 6.5) - 0.5));
    vec2 org = uLamp.z > 0.05 ? uLamp.xy : uGrid * vec2(0.68, 0.52);
    vec2 d = cell - org;
    float r = length(d);
    float ang = atan(d.y, d.x);
    float sweep = smoothstep(0.55, 0.0, mod(ang - t * 1.1 + 6.28318, 6.28318));
    float ring = smoothstep(1.2, 0.0, abs(fract(r * 0.04 - t * 0.14) - 0.5) * 24.0);
    v += amt * (iso * (0.42 + sweep * 0.72) + ring * 0.45);
  }

  // Mode 5 (Albums): off-center LP micro-grooves + rotating specular bowtie + tonearm
  if (mode == 5) {
    vec2 org = uGrid * vec2(0.5, 0.52);
    vec2 d = cell - org;
    float r = length(d);
    float ang = atan(d.y, d.x);
    float spd = max(uHand.z, 0.06);
    float grv = smoothstep(1.3, 0.0, abs(fract(r * 0.14 - t * spd * 1.4) - 0.5) * 16.0);
    float bowtie = pow(abs(cos(2.0 * ang - 0.75 + t * 0.12)), 4.0);
    float discMask = smoothstep(8.0, 12.0, r) * smoothstep(uGrid.x * 0.58, uGrid.x * 0.42, r);
    v += amt * discMask * grv * (0.28 + bowtie * 0.82);
  }

  // Mode 6 (Films): 35mm film-gate sprockets on edges + telecine sweep + VCR tracking head
  if (mode == 6) {
    float edgeX = min(cell.x, uGrid.x - 1.0 - cell.x);
    float sprock = step(2.0, edgeX) * step(edgeX, 6.0) * step(2.5, mod(cell.y + t * 12.0, 9.0));
    float rail = step(abs(edgeX - 8.0), 0.5) * 0.35;
    float sy = fract(t * 0.08) * (uGrid.y + 30.0) - 15.0;
    float sweep = smoothstep(8.0, 0.0, abs(cell.y - sy)) * 0.35;
    float head = uLamp.z > 0.05 ? smoothstep(1.4, 0.0, abs(cell.y - uLamp.y)) * 0.75 : 0.0;
    v += amt * (sprock * 0.65 + rail + sweep + head);
  }

  // Mode 7 (Books): editorial dotted baseline grid + drifting page light
  if (mode == 7) {
    float dots = step(mod(cell.x, 6.0), 0.6) * step(mod(cell.y, 6.0), 0.6) * 0.45;
    float slant = sin((cell.x * 0.03 + cell.y * 0.02) - t * 0.25) * 0.5 + 0.5;
    v += amt * (dots + smoothstep(0.62, 0.95, slant) * 0.38);
  }

  // Mode 8 (Projects): crisp architectural blueprint grid bent by Jesper Landberg gravitational lens
  if (mode == 8) {
    float gx = step(mod(p.x, 12.0), 0.75);
    float gy = step(mod(p.y, 12.0), 0.75);
    float grid = max(gx, gy) * 0.48 + (gx * gy) * 0.42;
    v += amt * grid;
    if (einstein < -0.5) v = 0.0;
    else v += einstein;
  }

  // Mode 9 (Future): Nordic directional wind streamlines + low-pressure vortex around pointer
  if (mode == 9) {
    vec2 flow = cell;
    if (uLamp.z > 0.05) {
      vec2 d = cell - uLamp.xy;
      float r = length(d);
      float curl = smoothstep(32.0, 0.0, r) * 6.0;
      flow += vec2(-d.y, d.x) / (r + 4.0) * curl;
    }
    float wind = fbm(flow * vec2(0.018, 0.065) - vec2(t * 0.14, 0.0));
    float streak = smoothstep(0.14, 0.0, abs(fract(wind * 5.0) - 0.5));
    float horizon = smoothstep(1.5, 0.0, abs(cell.y - uGrid.y * 0.48)) * 0.5;
    v += amt * (streak * 0.62 + horizon);
  }

  // Mode 10 (Contact): dual-trace Lissajous oscilloscope that phase-locks onto hovered link Y
  if (mode == 10) {
    float lock = uHand.w;
    float y0 = uGrid.y * 0.5 + sin(cell.x * 0.055 + t * 1.4) * (16.0 * (1.0 - lock));
    float y1 = uGrid.y * 0.5 + cos(cell.x * 0.038 - t * 1.1) * (24.0 * (1.0 - lock));
    float targetY = uHand.z > 1.0 ? uHand.z : uGrid.y * 0.5;
    float ly0 = mix(y0, targetY, lock);
    float ly1 = mix(y1, targetY + 4.0, lock);
    float trace = smoothstep(1.5, 0.0, abs(cell.y - ly0)) * 0.8 + smoothstep(1.5, 0.0, abs(cell.y - ly1)) * 0.5;
    float raster = (1.0 - step(0.1, mod(cell.y, 6.0))) * lock * 0.35;
    v += amt * (trace + raster);
  }

  v *= uProg2.x;

  // Cursor lamp + hand-shaped click stamps -> continuous unquantized phosphor trail (never latches ambient patterns)
  float lampIn = mode == 1 ? 16.0 : mode == 9 ? 28.0 : 9.0;
  float lampOut = mode == 1 ? 38.0 : mode == 9 ? 64.0 : 20.0;
  float lampGain = mode == 9 ? 0.35 : mode == 8 ? 0.2 : 0.85;
  float ld = length(cell - uLamp.xy);
  float mark = uLamp.z * lampGain * (smoothstep(lampIn, 0.0, ld) * 0.5 + smoothstep(lampOut, 0.0, ld) * 0.12);

  for (int i = 0; i < ${MAX_STAMPS}; i++) {
    vec4 s = uStamps[i];
    if (s.w < 0.5) continue;
    float k = s.z / 0.6;
    float side = max(k * 15.0, 1.0);
    vec2 d = cell - s.xy;
    // Stamp geometry echoes the channel hand: square, ring, swirl, bar, rule, film gate
    float dist = max(abs(d.x), abs(d.y)); // lamp, page, lock
    if (mode == 4 || mode == 5 || mode == 8) dist = length(d); // radar, groove, lens: ring
    else if (mode == 9) dist = length(d) + sin(atan(d.y, d.x) * 3.0 - k * 6.0) * 1.1; // weather: swirl
    else if (mode == 3) dist = length(d / vec2(2.8, 1.0)); // tune: packet bar
    else if (mode == 2) dist = length(d / vec2(1.0, 2.8)); // ruler: vertical rule
    else if (mode == 6) dist = max(abs(d.x) * 0.66, abs(d.y)); // head: 3:2 film gate
    mark += pow(max(1.0 - k, 0.0), 1.7) * step(side - 1.2, dist) * step(dist, side + 0.5) * 1.1;
  }

  float trail = clamp(max(mark, prev.b * uPersist), 0.0, 1.0);
  v = max(v, trail);

  // Etched [data-mask] text echo (works on any active channel)
  if (uMaskInfo.z > 0.5) {
    float my = cell.y + uMaskInfo.y - 1.0;
    if (my >= 0.0 && my < uMaskInfo.x) {
      float m = texelFetch(uMask, ivec2(int(cell.x) - 1, int(my)), 0).r;
      v = max(v, m * 0.55);
    }
  }

  float cap = 4.0;
  bool intro = uIntro < 1.0;
  if (intro) {
    v *= smoothstep(0.08, 0.6, uIntro);
    float my = cell.y + uMaskInfo.y;
    if (uMaskInfo.z > 0.5 && my >= 0.0 && my < uMaskInfo.x) {
      float m = texelFetch(uMask, ivec2(int(cell.x), int(my)), 0).r;
      v = max(v, m * step(bayer8(cell + 3.0), smoothstep(0.2, 0.8, uIntro)));
    }
  }

  // Quiet zones keep text legible
  for (int i = 0; i < ${MAX_QUIET}; i++) {
    if (i >= uQuietN || intro) break;
    cap = min(cap, floor(mix(uQuietCap[i], 4.0, smoothstep(0.0, 4.0, rectDist(cell + 0.5, uQuiet[i]))) + 0.001));
  }

  float shown = v;
  // Mode 7 (Books): Haoqi halftone iris reading loupe under pointer
  if (mode == 7 && uLamp.z > 0.05) {
    float iris = smoothstep(14.0, 9.0, length(cell - uLamp.xy));
    float mask = step(bayer8(cell), iris);
    shown = mix(v, 0.85 - v, mask * amt);
  }
  float shownLvl = min(floor(clamp(shown, 0.0, 1.0) * 4.0 + bayer8(cell) * 0.999), cap);
  o = vec4(shownLvl / 4.0, hCur, trail, hPrev);
}`
