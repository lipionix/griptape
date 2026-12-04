/** Click-stamp geometry per channel hand, injected into the sim shader (`sim.ts`). Never a plain square. */

/** Ring distance from the click origin, in cells. `x` = ring, `y` = second ring (1e3 = none). */
export const stampDist = /* glsl */ `
vec2 stampDist(vec2 d, int mode, float k) {
  if (mode == 1) return vec2(min(abs(d.x), abs(d.y)), 1e3); // lamp: crosshair cross
  if (mode == 2) return vec2(length(d / vec2(1.0, 2.6)), 1e3); // ruler: vertical rule
  if (mode == 3) return vec2(length(d / vec2(2.6, 1.0)), 1e3); // tune: packet bar
  if (mode == 5) return vec2(length(d), length(d) * 1.4); // groove: concentric grooves
  if (mode == 6) return vec2(max(abs(d.x) * 0.45, abs(d.y)), 1e3); // head: 2.2:1 film gate
  if (mode == 8) return vec2(max(abs(d.y), abs(d.x) * 0.866 + abs(d.y) * 0.5), 1e3); // lens: hexagon aperture
  if (mode == 9) return vec2(length(d) + sin(atan(d.y, d.x) * 3.0 - k * 6.0) * 1.1, 1e3); // weather: swirl
  if (mode == 10) return vec2(abs(d.x) + abs(d.y), 1e3); // lock: diamond
  return vec2(length(d), 1e3); // radar ring, page dotted ring
}`

/** Which cells of the ring stay lit: lamp arms stop short, tune bits, page dots. */
export const stampGate = /* glsl */ `
float stampGate(vec2 cell, vec2 d, int mode, float side) {
  if (mode == 1) return step(length(d), side * 1.35);
  if (mode == 3) return step(0.4, fract(d.x * 0.4));
  if (mode == 7) return step(0.5, mod(cell.x + cell.y, 2.0));
  return 1.0;
}`
