# References (optional)

Read only when the owner names a reference site ("like omarchy", "the arcmarumo transition"). Not part of the normal flow; `docs/design.md` and the specs always win.

Source: teardown of public HTML/CSS/JS on 2026-12-03 (no browser; feel and fps are inferred). Facts marked from code were read in the shipped bundles. We reimplement effects in our own code: no copied code, shaders, fonts, images or GIFs from these sites.

| Site | Owner likes | One-line take | File |
|---|---|---|---|
| omarchy.org | the instant pixel animation | Bayer-dithered pixel field + cursor lamp + click stamp | `omarchy.md` |
| arcmarumo.com | main inspiration: VHS/CRT mood | layered CRT overlay, channel-switch transition, tape deck | `arcmarumo.md` |
| haoqi.design | chunky pixels that move smoothly | dot-matrix iris transition, square-cell image reveal, pixel trail | `haoqi.md` |
| jesperlandberg.com | smoothness, "refraction" | gravitational-lens pass, rubber-sheet cursor, dt-correct damping | `jesperlandberg.md` |
| studiojamoora.com | the cursor only | lerp cursor with squash-stretch and context modes | `studiojamoora.md` |
| zrk.technology | grain + techy animation | HUD telemetry, decrypt/scramble text, odometer, single loud accent | `zrk.md` |

## Owner taste (applies to every reference)
- Likes: square, pixel, grainy, dark, patina, smooth motion, eye candy.
- Dislikes: light themes, rounded shapes, round dots; realistic/heavy 3D.
- Our palette is mono + one red (`docs/design.md`): translate any reference colour into tokens, never copy it.

## How to use
1. Read the site's file: "how it works" + "parameters" are enough to rebuild the effect.
2. Check "Our adaptation" and the backlog id; follow `docs/effects.md` (one canvas, one ticker, tiers, FX OFF).
3. Record a decision row if you deviate from the adaptation written here.
