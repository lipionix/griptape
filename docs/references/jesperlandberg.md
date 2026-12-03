# jesperlandberg.com

URL: https://jesperlandberg.com (Nuxt, three.js, GSAP; whole page drawn in one WebGL canvas with planes synced to DOM rects).

## Owner
- Likes: how smooth everything feels; the liquid "refraction" around the cursor.
- Not ours: rendering the whole DOM in WebGL (a11y/SEO, size), fixed body with virtual scroll, commercial font.

## How it works (plain terms)
- Gravitational lens: the scene is rendered to a texture, then a full-screen pass looks up each pixel from a displaced position. For distance t from the lens centre and lens radius E, the source radius is `b = t - E²/t`, faded out beyond a reach band so the effect stays local. Red and blue use slightly different radii (chromatic split). The rim wobbles with `sin(3a + 0.7t)*0.6 + sin(5a - 0.45t)*0.4`. Inside the horizon is black. Opening/closing tweens a 0..1 progress; the lens can glide between elements (0.85 s).
- Rubber-sheet cursor: a low-res height field; each frame every cell moves toward the average of its 4 neighbours, decays, and gets a Gaussian bump at the pointer. The final image shifts UVs by the field slope and shades by it (light from one side), faded near screen edges.
- Smoothness: every motion is time-step independent (`1 - exp(-k*dt)` damping or springs); tweens short, 0.22-0.85 s, ease-out (expo/power2).

## Parameters
| Name | Value |
|---|---|
| Lens radius / reach | 0.11-0.2 / 0.09-0.16 (fraction of screen) |
| Chromatic split | 0.004 |
| Rim wave | 0.025-0.05 |
| Sheet warp / shade | 0.1 / 1.2 |
| Tween length | 0.22-0.85 s, ease-out |

## Our adaptation (status)
- Built: dt-correct damping in the field (program crossfade ~500 ms, lamp easing).
- Planned: P-03 micro-lens on project images, computed in the shared field at cell resolution (our own code from the formula above), no DOM in WebGL.
- Not taken: whole-page WebGL, virtual scroll, page-to-page plane morphs.
