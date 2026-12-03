# zrk.technology

URL: https://zrk.technology (Webflow, GSAP + ScrollTrigger, Lenis, Lottie; Geist Mono + Inter Display).

## Owner
- Likes: the grain and the techy, telemetry-style animation; one loud accent colour.
- Not ours: very floaty scroll (lerp 0.04), commercial grain GIF, 680-frame image sequences, fake loading percentages.

## How it works (plain terms)
- Palette: near-black `#050505`, light grey text, one orange accent.
- Grain: a full-screen tiling animated GIF at opacity 0.1 with screen blend on top of everything.
- Preloader: % counter for 3.2 s, halves slide apart (0.7/0.9 s in-out), then text decrypt.
- Decrypt text: characters cycle through `XO#*@!&?%ABR60$` every 18 ms, revealing left to right, 60 ms stagger per line. Scroll-enter scramble 0.8 s ease-out.
- Flicker-in: per character 0.32 s keyframes with an accent flash and opacity stutter, 28 ms stagger.
- Odometer numbers: digits roll like a slot machine.
- HUD details: live local clock, cursor X/Y readout, dashed progress bar (repeating-gradient mask), `//` comments. Cursor: small cross, lerp 0.15, rotates 90 deg and scales 1.2 on hover.

## Parameters
| Name | Value |
|---|---|
| Decrypt tick / stagger | 18 ms / 60 ms per line |
| Flicker-in | 0.32 s per char, 28 ms stagger |
| Grain opacity | 0.1 (theirs; ours <= 0.06 x `--crt`) |
| Cursor lerp | 0.15 |

## Our adaptation (status)
- Built: HUD vocabulary in channel strips (`CH-nn`), one-time scramble on HUD text (`src/effects/scramble`), pointer-cell digits in the top HUD (`src/client/readout.ts`), single red accent, our own SVG-noise grain at low opacity. Per-channel timecode and signal bars were removed.
- Candidates (ask the owner): Almaty clock and cursor cell readout in the HUD (only real data), odometer for years in education.
- Not taken: GIF grain, image sequences, fake % loader, floaty scroll, flicker on headings or prose.
