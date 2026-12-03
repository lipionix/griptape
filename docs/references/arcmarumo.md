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
- Hover glitch (re-checked live CSS 2026-12-03): 0.36 s `step-end`, 6 keyframes: horizontal jumps of ~0.1 em with skew -8..6 deg, clip-path slices (top 55 % / bottom 45 %) for one step each, red/blue text-shadow ±0.08 em at ~70 % alpha that flips side halfway, settles by 84 %.
- Channel switch (View Transitions, `--channel-ms` 0.9 s, `steps(1)`): old page holds ~50 % while it jumps every ~3.7 % (translate ±1-5 %, skew ±3-6 deg, scale 1.03-1.1), alternate frames masked by uneven horizontal bands (repeating gradient, 14/5/28/2/34/7 px), then collapses by clip-path; behind it a snow tile jumps to 6 offsets; one blue frame. New page mirrors the jumps in reverse. Each frame also swaps `filter` (grayscale/sepia + hue-rotate + brightness 1.2-1.6 + contrast 1.4-2.2): big luminance flicker.
- Media blocks: "tracking" bar (14 % high soft band, 2.4 s linear down), sleeve-in 6 % rise, tear stripes (`mix-blend-mode: difference`, 0.3 s step-end).
- Motion: critically damped spring (omega 7 for the deck, 16 for the cursor caption); swap-in 0.8 s `cubic-bezier(.16,1,.3,1)`, swap-out 0.42 s `cubic-bezier(.7,0,.84,0)`. VCR session clock `00:00:00`.
- 3D (React Three Fiber, three.js ~900 kB raw chunk, lazy): detailed modelled cassette (shell box + 6-spoke reels, torus flanges, tape as a 220-segment tube, screws, window) and CD/jewel cases (wall-thickness boxes). PBR: `MeshPhysicalMaterial` with clearcoat 0.25-0.5, roughness 0.14-0.8, metal parts metalness 1, generated normal/roughness maps, canvas-printed card textures. Telephoto camera fov 14 deg at z 10 (flat, graphic silhouettes), `frameloop: demand` (renders only while moving), damping `1 - exp(-k dt)`; post pass into a half-float target for the bent-screen look. Weak GPU -> flat 2D.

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
- Built (owner t26u): VCR channel switch `vcr-out`/`vcr-in` (`vcr.css`, `--dur-channel` 900 ms, `steps(1)`): jumps ±0.6-3 % + skew ±1-5 deg, `--bands` mask in cell units on alternate frames, 1 px RGB drop-shadow split; plus a field tear (display pass, `uGlitch`: bands of 3 rows jump sideways by up to ~1.7 cells, 24 steps/s, 0.4 s) on every channel change and on shelf select ("VCR play"). Luminance stays flat: no filter flashes, snow or blue frame (photosensitivity rule).
- Built: `.glitch` hover (0.36 s step-end, offsets in cells, red/blue fringe) on shelf captions only, not on body links.
- Built (owner t27u, D-34): media3d on three.js in a lazy chunk: their camera (fov 14 at z 10), MeshPhysicalMaterial clearcoat 0.4 / roughness 0.45, cassette with 6-spoke reels, record sleeve + disc, hinged book; their spring rates (select omega 7, hover 12, tilt 10) and demand rendering; then our half-cell pixelation, Bayer phosphor dither and grain as a post pass.
- Built (owner t27u, site-wide motion, D-35): `--dur-in` 800 ms + `--ease-out` and `--dur-out` 420 ms + `--ease-in` tokens; channel switch 0.9 s steps(1); grain 0.9 s / 8 steps; power-on 420 ms; reticle spring omega 24 for target snaps only (16 felt sluggish, owner t36u), shelf springs 7/12/10. Kept: intro 1.4 s, OSD 1.6 s, glitch 0.36 s (no counterpart).
- Not taken: rolling bar, aperture flicker, DOM barrel bend, glitch on every link, brightness/hue filter flashes, blue screen, real tape wear textures.
