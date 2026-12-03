# omarchy.org

URL: https://omarchy.org (Astro + React islands, Tailwind 4). Hero = Canvas 2D pixel field, no WebGL.

## Owner
- Likes: the instant pixel animation in the first second; reactive, cheap, crisp.
- Dislikes / not ours: green Tokyo-Night palette, flat 2D with no depth or glow.

## How it works (plain terms)
- One canvas covers the hero. The screen is a grid of square cells; the wordmark is an 81x19 bitmap and its DOM box sets the cell size, so all UI snaps to one pixel lattice (`data-px-snap` elements are nudged onto it).
- Each frame, per cell: brightness = edge vignette (calm centre) x drifting value noise (2 octaves, blurred tileable noise, moving ~0.14 and ~0.055 cells/s) + a small per-cell sine twinkle.
- Ordered dithering: a cell is lit only if brightness > threshold; threshold = 78% from an 8x8 Bayer matrix + 22% white noise (breaks the visible pattern). 3 colour steps (dim / mid / lit) chosen by cursor influence.
- Cursor lamp: soft radial glow, reach ~12 cells, quadratic falloff, eased toward the pointer (30% per frame). Fades near buttons so text stays readable. When idle a ghost cursor drifts on a Lissajous path.
- Click stamp: hold to charge, release stamps a 15x15 glyph that expands and fades (ease-out cubic, 0.65-1.2 s, amplitude (1-t)^1.7), max 4 alive.
- Intro: a text-effects engine "etches" the wordmark with block characters (█▀▄░▒▓) per visit; canvas fades in 0.9 s ease-out; text rises 0.55 s `cubic-bezier(.21,.47,.32,.98)` with 90 ms stagger.
- ~40 fps cap, DPR <= 2, paused off-screen; reduced motion = one static frame.

## Parameters
| Name | Value |
|---|---|
| Bayer / noise threshold mix | 0.78 / 0.22 |
| Noise drift | 0.14 and 0.055 cells/s, 2 octaves |
| Lamp reach, easing | ~12 cells, quadratic, 0.3/frame |
| Stamp | 15x15 cells, 0.65-1.2 s, max 4 |
| fps cap | ~40 |

## Our adaptation (status)
- Built: the field (`src/gl/screen.ts`, `shaders.ts`) in WebGL2 at cell resolution with Bayer 8x8 dither to 5 levels, cursor lamp, click stamps, name mask from the real Handjet `<h1>` (`data-mask`), quiet zones under text (`data-quiet`), mono ramp `phos-0..3`.
- Planned: F-01 intro (power-on + etch from the mask, our own code), F-02 cell-quantised cursor.
- Not taken: their WASM text engine, bitmap wordmark, music bands, green palette.
