# arcmarumo.com

URL: https://arcmarumo.com (Next.js, React Three Fiber for a 3D tape deck; the rest is CSS, Canvas 2D, SVG filters).

## Owner
- Likes: the whole VHS/CRT mood; main inspiration. Later chose VHS cassettes for the films block (`docs/specs/media-3d.md`).
- Not ours: CRT layers over body text (readability), worn realistic tape textures, commercial fonts (NeueBit, PP Neue Montreal Mono), blue screen flash.

## How it works (plain terms)
- The page is a "TV screen" scaled by a design unit (`min(100cqw/1728, 100cqh/1117)`); palette near-black `#111`, warm off-white ink, one red.
- CRT overlay above everything (pointer-events none), in layers:
  1. RGB aperture stripes 1 px each (very low alpha), flickering 0.12 s in 2 steps.
  2. Scanlines: a canvas draws a dark band (alpha ~0.32) every 3 px, each line bent by barrel curvature `y' = cy + (y-cy)/(1+K*x²)`, K 0.16; redrawn on resize only.
  3. Vignette: radial transparent 55% -> black ~55% alpha at the edge.
  4. Rolling bar: soft light band 28% of height, 7 s linear loop.
  5. Grain: SVG fractal-noise tile (base frequency 0.85, 2 octaves), 240 px, opacity 0.05, jumped to 8 random offsets per 0.9 s.
  6. Chromatic text: ±0.6 px red/blue text-shadow + faint bloom on chrome text.
  7. Barrel bend of the DOM with an SVG displacement map (desktop non-Safari only).
- Hover glitch on links: 0.36 s step-end skew/clip slices + RGB shadow.
- Page transition "channel switch" (CSS View Transitions): snow background, one blue frame, old page leaves in horizontal bands with clip collapse, new page mirrors it; 0.9 s.
- Motion: critically damped spring (omega 7 for the deck, 16 for the cursor caption); swap-in 0.8 s `cubic-bezier(.16,1,.3,1)`, swap-out 0.42 s `cubic-bezier(.7,0,.84,0)`. VCR session clock `00:00:00`.
- Tape deck: boxes with procedurally drawn wear, on an arc carousel, drag tilt/squash, renders only while moving; weak GPU -> flat 2D fallback.

## Parameters
| Name | Value |
|---|---|
| Scanline pitch / alpha | 3 px / 0.32 (theirs) |
| Barrel K | 0.16 |
| Grain | 240 px tile, opacity 0.05, 8 steps / 0.9 s |
| Fringe | ±0.6 px |
| Easings | out `(.16,1,.3,1)`, in `(.7,0,.84,0)` |

## Our adaptation (status)
- Built: heavy CRT only inside the field canvas (K 0.10, bloom, scanlines, fringe); a capped `.crt` overlay above text (scanline 15% x `--crt`, grain 6%, corner vignette, no blend modes, no flicker); `.fringe` on Handjet display type only; calm 600 ms channel switch without the blue frame; session timecode in channel strips; same two easings as tokens.
- Planned: media shelves (M-01..M-06) with low-poly dithered cassettes and our own labels.
- Not taken: rolling bar, aperture flicker, DOM barrel bend, hover glitch on every link, blue screen.
