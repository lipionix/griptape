/** Click-stamp geometry per channel hand, injected into the sim shader (`sim.ts`).
 *  One law for every channel: an expanding ring, distorted by that hand's own pattern. Never a square, never an icon. */

/** Ring distance from the click origin, in cells. `x` = primary ring, `y` = trailing harmonic echo. */
export const stampDist = /* glsl */ `
vec2 stampDist(vec2 d, int mode, float k) {
  float r = length(d);
  float a = r > 1e-4 ? atan(d.y, d.x) : 0.0;
  if (mode == 1) r += (fbm(vec2(cos(a), sin(a)) * 2.4 + k * 4.0) - 0.5) * 3.0; // lamp: rubber-sheet noise ripple
  else if (mode == 2) r += smoothstep(0.78, 0.92, fract(a * 3.8197)) * 2.2; // ruler: 24 graduation ticks
  else if (mode == 3) r += (smoothstep(0.46, 0.54, fract(a * 1.9099)) - 0.5) * 2.4; // tune: square bus wave
  else if (mode == 4) r += sin(a * 4.0 + k * 7.0) * 1.5; // radar: rotating sonar lobes
  else if (mode == 5) r += sin(r * 1.6 - k * 10.0) * 0.6; // groove: micro-grooves
  else if (mode == 6) r = length(d / vec2(1.6, 1.0)) + sin(d.x * 0.6 - k * 9.0) * 0.5; // head: telecine gate jitter
  else if (mode == 7) r += sin(a * 6.0 + k * 5.0) * 0.5; // page: paper wobble
  else if (mode == 8) r += sin(a * 2.0) * 0.9 - 2.2 * smoothstep(0.0, 5.0, r) / (r * 0.35 + 1.0); // lens: gravitational pull
  else if (mode == 9) r += sin(a * 3.0 - k * 6.0) * 1.1; // weather: wind swirl
  else if (mode == 10) r += sin(a * 2.0 + k * 8.0) * 1.5; // lock: Lissajous lobes
  return vec2(r, r * (mode == 5 ? 1.35 : 1.48));
}`

/** Soft-profiled shockwave band: crisp leading front, smooth trailing wake for Bayer8 phosphor feathering. */
export const stampWave = /* glsl */ `
float stampWave(float dist, float side, float h) {
  return smoothstep(side - h * 1.4, side, dist) * smoothstep(side + h * 0.6, side, dist);
}`

/** Which cells of the ring stay lit: the Books stamp stipples instead of drawing a solid line. */
export const stampGate = /* glsl */ `
float stampGate(vec2 cell, int mode) {
  return mode == 7 ? step(0.5, mod(cell.x + cell.y, 2.0)) : 1.0;
}`
