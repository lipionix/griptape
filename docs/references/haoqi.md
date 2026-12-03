# haoqi.design

URL: https://haoqi.design (Next.js, React Three Fiber, pmndrs postprocessing, Lenis, Motion).

## Owner
- Likes: chunky pixels that still move smoothly; pixel-native transitions.
- Not ours: light theme option, lime selection colour, heavy fluid sim and glass object.

## How it works (plain terms)
- Route transition: a full-screen canvas appears only during navigation. A circular hole (soft edge) grows from the centre; the screen is cut into 16 px cells and each cell draws a dot whose radius = 0.8 x the hole's coverage at the cell centre. The page closes and opens as a halftone iris, 0.8 s, easing `cubic-bezier(.22,1,.36,1)`.
- Image reveal: hovering an image shows a second image through a growing grid of squares (each cell fills when its distance from the centre is below the progress), with a brief negative/positive flip.
- Pixel trail: the last 16 pointer positions light the cells they fall in, each fading over time; small squares follow on the same grid.
- Smooth scroll lerp 0.1. Only renders during transitions (cheap at rest).

## Parameters
| Name | Value |
|---|---|
| Iris cell / dot radius | 16 px / 0.8 x coverage |
| Iris duration, easing | 0.8 s, `(.22,1,.36,1)` |
| Trail length | 16 positions |
| Scroll lerp | 0.1 |

## Our adaptation (status)
- Built: the pixel lattice idea lives in the field (cell size `--cell`, fixed per session).
- Candidates (not in backlog yet; ask the owner): square-cell image reveal for project images (inside the field or CSS mask steps), a short cell trail behind the F-02 reticle.
- Not taken: route iris (single page, no route changes), fluid sim, glass refraction, Lenis.
