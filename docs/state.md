# State

Updated: 2026-12-03 (session: 3D shelf rescue, broadcast frame, 10 field worlds & bespoke channels). Overwrite this file each session; keep it under 40 lines.

## Done
- Scaffold: Astro 7, TS 6, pnpm, plain CSS + tokens (D-21). i18n en/kk/ru, `/` picker, trilingual 404, language links keep `#hash`.
- All 10 channels redesigned with meaningful titles, richer copy and bespoke archetypes (D-55, D-56): Hero test-card + live `ChannelDirectory` + Almaty clock; Education vernier timeline (`2013—2024—`); Learning 5-band tuner + `BUS/WAVE/PULSE` + `// i use arch btw` easter egg; Life animated pixel synapse/wave/Anki visualizers (`Viz.astro`); Music genres + interactive artist selector above 3D vinyl arc; Films VHS rack; Books localized authors + spine-out library shelf; Projects Omarchy monograph (`i use arch btw` capture word); Future overcast horizon; Contact signal-lock patch panel.
- Instant locale prefetch (`<link rel="prefetch">`) + crisp 220ms CRT shutter-wipe language transition (`vcr.css`).
- Full-height 3-row `Channel.astro` frame + fixed bottom `01..10` tuner rail (`ChannelRail.astro`); per-channel `[data-mask]` etching.
- 10 visible-at-rest + interactive WebGL2 field worlds in `src/gl/sim.ts` + `display.ts` (2D rubber-sheet wave on Hero, vernier oscilloscope on Education, logic-analyzer bus on Learning, topo contour radar on Life, LP bowtie grooves on Albums, 35mm sprockets + VCR head on Films, dotted ledger + Haoqi halftone iris on Books, blueprint grid + Jesper Landberg gravitational lens on Projects, Nordic wind streamlines on Future, Lissajous-to-phase-lock on Contact).
- 3D shelves (D-54, D-56): distinct 3D choreographies per medium (vinyl = arcmarumo fan arc, VHS = angled rack spine-to-face flip, books = spine-out library shelf pull-and-open), smooth edge scale (no pop-in), animated title swaps with Omarchy block-etch, studio softbox + ACES/rim dither.
- WebGL field (D-55, D-56): 10 visible-at-rest worlds, continuous unquantized phosphor trail (no ambient latching, survives tab switches), Omarchy click-etch & hold-to-charge double stamps, fast 9-tap bloom at dpr 1, debounced mask rasterisation, cached cursor/media3d rects (zero 60fps reflow), velocity squash-stretch reticle with signal brackets, and staggered channel-enter animations.
- Interactive top HUD: live session timecode (click = CRT degauss pulse), `‹ CH-nn NAME ▾ ›` channel stepper, 4-step `CRT` intensity toggle, `EN KK RU`, pointer-cell readout, `SND`/`FX`. Fixed-height Life card stage (no height jump).
- Procedural sound (S-04..S-07 not started), remote, CRT idle, gates (`pnpm verify` + smoke + `pnpm look`).

## In progress
- Nothing.

## Known issues
- fps only measured with software GL in headless Chrome.
- kk machine-drafted (needs native review); `SITE_URL` unset.

## Next
1. S-04 sources + `pnpm audio:build`, then S-05 engine, S-06 events, S-07 mix.
2. M-06 tune shelves at 390 px + lite tier; keyboard-only pass.
3. Release: acceptance, `docs/release.md`, `docs/ai-evidence.md`, tag `v1.0.0` (owner go).
