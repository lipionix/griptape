// GLSL for the global field. Pass A (sim) runs at cell resolution, pass B (display) at screen resolution.
import { bayer8 } from '../lib/glsl'

// Levels: 0 = background, 1 = phos-0 (max under text), 2 = phos-1, 3 = phos-2, 4 = phos-3 (crest).

export const vert = /* glsl */ `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`

export const MAX_QUIET = 16
export const MAX_STAMPS = 8

export const sim = /* glsl */ `#version 300 es
precision highp float;
uniform vec2 uGrid;          // cells (w, h)
uniform float uTime;
uniform vec4 uProg;          // noise, scan, rain, rings
uniform vec2 uProg2;         // level, speed
uniform vec3 uLamp;          // x, y (cells, top-left origin), strength
uniform vec4 uHand;          // mode, amount, param, lock (D-53)
uniform vec4 uStamps[${MAX_STAMPS}]; // x, y, age (s), on
uniform vec4 uQuiet[${MAX_QUIET}];   // x0, y0, x1, y1 (cells, top-left origin)
uniform float uQuietCap[${MAX_QUIET}]; // max level inside: 1 = text (default), 2 = display type
uniform int uQuietN;
uniform sampler2D uMask;     // text twin, document space
uniform vec3 uMaskInfo;      // mask height in cells, scroll offset in cells, on
uniform int uOctaves;
uniform float uIntro;        // F-01 power-on progress 0..1, 1 = done
uniform sampler2D uPrev;     // last frame (W-03 phosphor persistence)
uniform float uPersist;      // decay factor this frame, 0 = off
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
  vec2 cell = vec2(floor(gl_FragCoord.x), uGrid.y - 1.0 - floor(gl_FragCoord.y)); // top-left origin
  float mode = uHand.x;
  float amt = uHand.y;
  bool radar = mode > 3.5 && mode < 4.5;
  bool groove = mode > 4.5 && mode < 5.5;
  bool weather = mode > 8.5 && mode < 9.5;
  bool lens = mode > 7.5 && mode < 8.5 && uLamp.z > 0.05;
  bool head = mode > 5.5 && mode < 6.5 && uLamp.z > 0.05;
  // Pattern sample. Lens and head bend the field; the lamp stays on the true cell.
  vec2 p = cell;
  if (lens) {
    vec2 d = cell - uLamp.xy;
    float t = max(abs(d.x), abs(d.y));
    float reach = 16.0;
    if (t > 1.0 && t < reach) {
      float b = t - 25.0 / t;
      float k = clamp(b / t, 0.25, 1.55);
      k = mix(1.0, k, amt * smoothstep(reach, reach * 0.5, t));
      p = uLamp.xy + d * k;
    }
  }
  if (head) p.x += smoothstep(2.5, 0.0, abs(cell.y - uLamp.y)) * amt * 6.0;

  float t = uTime * uProg2.y;
  float v = 0.0;

  // noise: slow drifting phosphor clouds. Lock pulls the clouds down.
  float n = fbm(p * vec2(0.045, 0.06) + vec2(t * 0.06, -t * 0.025));
  float noiseTerm = uProg.x * smoothstep(0.42, 0.98, n) * 1.15;
  if (mode > 9.5 && mode < 10.5) noiseTerm *= 1.0 - uHand.w;
  v += noiseTerm;

  // scan: a soft bar travelling down the screen with a bright leading edge
  float sy = fract(t * 0.045) * (uGrid.y + 40.0) - 20.0;
  float dy = p.y - sy;
  v += uProg.y * (smoothstep(-14.0, 0.0, dy) * smoothstep(1.5, 0.0, dy) * 0.55 + step(abs(dy), 0.5) * 0.35 * hash(vec2(p.x, floor(t * 12.0))));

  // rain: sparse falling cells. Tune densifies the column under the hand.
  float col = hash(vec2(p.x, 3.1));
  float tuned = (mode > 2.5 && mode < 3.5) ? smoothstep(24.0, 1.5, abs(p.x - uHand.z)) * amt : 0.0;
  float gate = mix(0.82, 0.42, tuned);
  float fall = fract(t * (0.05 + col * 0.12) + col) * (uGrid.y + 30.0);
  float tail = fall - p.y;
  v += uProg.z * step(gate, col) * smoothstep(18.0, 0.0, tail) * step(0.0, tail);
  v += tuned * step(abs(p.x - uHand.z), 0.75) * 0.7;

  // rings: centre, or the pointer (radar), or a tight groove, or one slow front
  vec2 origin = uGrid * vec2(0.5, 0.45);
  float ringSpeed = 0.12;
  float ringFreq = 0.035;
  float ringW = uProg.w;
  if (radar && uLamp.z > 0.05) origin = mix(origin, uLamp.xy, amt);
  if (groove) {
    ringFreq = 0.08;
    ringSpeed = max(uHand.z, 0.04);
    ringW = max(ringW, 0.9 * amt);
  }
  if (weather) {
    ringFreq = 0.015;
    ringSpeed = 0.035;
    ringW = max(ringW, 0.75 * amt);
  }
  float r = length(p - origin);
  if (radar) {
    v += ringW * 0.45 * (
      smoothstep(1.5, 0.0, abs(fract(r * 0.03 - t * 0.07) - 0.5) * 28.0) +
      smoothstep(1.5, 0.0, abs(fract(r * 0.03 - t * 0.13) - 0.5) * 28.0) +
      smoothstep(1.5, 0.0, abs(fract(r * 0.03 - t * 0.21) - 0.5) * 28.0)
    );
  } else {
    v += ringW * smoothstep(1.5, 0.0, abs(fract(r * ringFreq - t * ringSpeed) - 0.5) * 28.0) * 0.6;
  }

  v *= uProg2.x;
  // ruler: two year-bands under the copy. head: a short mark; the sample shear is above.
  if (mode > 1.5 && mode < 2.5) {
    float edge = uGrid.y * 0.42;
    for (int i = 0; i < ${MAX_QUIET}; i++) {
      if (i >= uQuietN) break;
      if (uQuiet[i].y <= uGrid.y * 0.8) edge = max(edge, uQuiet[i].w + 5.0);
    }
    float yB = min(edge + 18.0, uGrid.y * 0.86);
    float span = step(uGrid.x * 0.08, cell.x) * step(cell.x, uGrid.x * 0.92);
    float band = span * max(step(abs(cell.y - edge), 0.5), step(abs(cell.y - yB), 0.5));
    float hx = uLamp.z > 0.05 ? smoothstep(3.0, 0.0, abs(cell.x - uLamp.x)) : 0.0;
    v += amt * band * (0.78 + hx * 0.22);
  }
  if (mode > 5.5 && mode < 6.5 && uLamp.z > 0.05)
    v += amt * smoothstep(1.1, 0.0, abs(cell.y - uLamp.y)) * smoothstep(12.0, 5.0, abs(cell.x - uLamp.x)) * 0.85;

  // cursor lamp. Home is wide. Weather is huge and dim. Other laws fade the lamp in with the mode.
  float lampIn = 10.0;
  float lampOut = 22.0;
  float lampGain = 1.0;
  float lampMix = mode < 0.5 ? 1.0 : amt;
  if (mode > 0.5 && mode < 1.5) { lampIn = 16.0; lampOut = 40.0; }
  if (weather) { lampIn = 30.0; lampOut = 70.0; lampGain = 0.32; }
  float ld = length(cell - uLamp.xy);
  v += uLamp.z * lampGain * lampMix * (smoothstep(lampIn, 0.0, ld) * 0.55 + smoothstep(lampOut, 0.0, ld) * 0.12);

  // stamps: expanding square outline
  for (int i = 0; i < ${MAX_STAMPS}; i++) {
    vec4 s = uStamps[i];
    if (s.w < 0.5) continue;
    float k = s.z / 0.6;
    float side = max(k * 14.0, 1.0);
    float box = max(abs(cell.x - s.x), abs(cell.y - s.y));
    v += pow(max(1.0 - k, 0.0), 1.7) * step(side - 1.2, box) * step(box, side + 0.5) * 1.15;
  }

  // text twin (etched name), offset by one cell
  if (uMaskInfo.z > 0.5) {
    float my = cell.y + uMaskInfo.y - 1.0;
    if (my >= 0.0 && my < uMaskInfo.x) {
      float m = texelFetch(uMask, ivec2(int(cell.x) - 1, int(my)), 0).r;
      v = max(v, m * 0.5);
    }
  }

  // intro: dither fade-in, then the name etched from the mask in Bayer order at crest level (text is hidden meanwhile)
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

  // phosphor persistence reads the unflipped base (.b) so a page turn cannot latch bright
  float pv = texelFetch(uPrev, ivec2(gl_FragCoord.xy), 0).b;
  v = max(v, pv * uPersist * step(0.7, pv));

  // quiet zones: cap the level inside text rects, released smoothly over ~4 cells
  for (int i = 0; i < ${MAX_QUIET}; i++) {
    if (i >= uQuietN) break;
    if (intro) break;
    cap = min(cap, floor(mix(uQuietCap[i], 4.0, smoothstep(0.0, 4.0, rectDist(cell + 0.5, uQuiet[i]))) + 0.001));
  }

  float baseLvl = floor(clamp(v, 0.0, 1.0) * 4.0 + bayer8(cell) * 0.999);
  baseLvl = min(baseLvl, cap);
  // page: square negative under the pointer. lock: a still raster as the snow falls
  float shown = v;
  if (mode > 6.5 && mode < 7.5 && uLamp.z > 0.05) {
    vec2 dd = abs(cell - uLamp.xy);
    shown = mix(v, 0.7 - v, step(max(dd.x, dd.y), 11.0) * amt);
  }
  if (mode > 9.5 && mode < 10.5) shown += (1.0 - step(0.1, mod(cell.y, 5.0))) * uHand.w * 0.55;
  float shownLvl = floor(clamp(shown, 0.0, 1.0) * 4.0 + bayer8(cell) * 0.999);
  shownLvl = min(shownLvl, cap);
  o = vec4(shownLvl / 4.0, 0.0, baseLvl / 4.0, 1.0);
}`

export const display = /* glsl */ `#version 300 es
precision highp float;
uniform sampler2D uSim;
uniform vec2 uGrid;      // cells
uniform vec2 uRes;       // device px
uniform float uDpr;
uniform float uCell;     // css px per cell
uniform float uCrt;      // 0..1
uniform float uBend;     // barrel K (0 = off)
uniform float uBloom;    // 0 = off
uniform vec3 uBg;
uniform vec3 uPhos[4];
uniform vec3 uSignal;
uniform vec4 uTape;       // rewind 0..1, frame catch 0..1, VCR tear 0..1, step seed (24/s)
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
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;     // css px, top-left origin
  vec2 size = uRes / uDpr;
  vec2 cc = px / size * 2.0 - 1.0;
  float r2 = dot(cc, cc);
  vec2 bent = (cc * (1.0 + uBend * r2) / (1.0 + uBend)) * 0.5 + 0.5;
  // corner falloff (bend pushes corners outside)
  vec2 edge = smoothstep(vec2(0.0), vec2(0.015), bent) * smoothstep(vec2(0.0), vec2(0.015), 1.0 - bent);
  vec2 p = bent * size;
  // VCR tear (real jumps / tape select) and rewind (fast scroll): bands of rows jump sideways, stepped
  float rew = uTape.x;
  p.y += uTape.y * uCell * 10.0; // frame catch after a rewind
  if (uTape.z > 0.0 || rew > 0.0) {
    float band = floor(p.y / (uCell * (rew > 0.0 ? 2.0 : 3.0)));
    float h = fract(sin(dot(vec2(band, uTape.w), vec2(12.9898, 78.233))) * 43758.5453);
    p.x += step(0.62, h) * (h - 0.81) * 9.0 * uCell * uTape.z;
    p.x += step(1.0 - 0.4 * rew, h) * (h - 0.5) * 16.0 * uCell * rew;
    // head-switch noise: the bottom rows shear and sparkle while the tape runs fast
    if (p.y > size.y * 0.955) p.x += (h - 0.5) * uCell * 8.0 * rew;
  }
  vec2 cellF = p / uCell;
  vec2 cid = floor(cellF);
  vec2 f = fract(cellF);

  float l = lvlAt(cid);
  // rewind smear: lit cells streak sideways
  for (int k = 1; k <= 4; k++) {
    if (rew <= 0.0) break;
    l = max(l, floor(lvlAt(cid - vec2(float(k), 0.0)) * (1.0 - float(k) * 0.2) * rew + 0.5));
  }
  vec3 col = pal(l);
  // g channel = signal flag from effect layers (one red sticker per shelf)
  if (l > 0.5 && cid.x >= 0.0 && cid.y >= 0.0 && cid.x < uGrid.x && cid.y < uGrid.y &&
      texelFetch(uSim, ivec2(int(cid.x), int(uGrid.y - 1.0 - cid.y)), 0).g > 0.5) col = uSignal * (0.5 + l / 8.0);

  // LED cells: square pixels with a dark gap (visible lattice)
  float gap = 1.0 / uCell;
  float inside = step(gap, f.x) * step(gap, f.y);
  col = mix(uBg, col, mix(1.0, 0.25 + 0.75 * inside, 0.85 * step(0.5, l)));

  // chromatic fringe: a <= 1px red/blue sliver on the dark side of lit cell edges (never tints lit cells)
  if (l < 2.5) {
    float fr = uCrt;  // css px
    float lr = lvlAt(floor((p + vec2(fr, 0.0)) / uCell));
    float lb = lvlAt(floor((p - vec2(fr, 0.0)) / uCell));
    if (lr >= 2.5) col += vec3(0.85, 0.08, 0.12) * 0.45 * uCrt;
    if (lb >= 2.5) col += vec3(0.08, 0.35, 0.85) * 0.40 * uCrt;
  }

  // phosphor bloom from lit neighbours
  if (uBloom > 0.0) {
    float g = 0.0;
    for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
      float n = lvlAt(cid + vec2(x, y));
      float w = 1.0 / (1.0 + float(x * x + y * y));
      g += w * max(n - 2.0, 0.0);
    }
    col += uPhos[2] * g * 0.045 * uBloom;
  }

  // scanlines (heavy, on the field only): 3 css px period
  float sl = step(2.0, mod(px.y, 3.0));
  col *= 1.0 - 0.32 * uCrt * sl;
  // vignette, corners only
  float vig = smoothstep(0.55, 1.45, r2);
  col *= 1.0 - 0.55 * uCrt * vig;
  col *= edge.x * edge.y;
  o = vec4(col, 1.0);
}`
