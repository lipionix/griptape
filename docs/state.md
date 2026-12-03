# State

Updated: 2026-12-03 (session: 3D shelf rescue, broadcast frame, 10 field worlds & bespoke channels). Overwrite this file each session; keep it under 40 lines.

## Done
- Scaffold: Astro 7, TS 6, pnpm, plain CSS + tokens (D-21). i18n en/kk/ru, `/` picker, trilingual 404, instant in-place locale morph (`src/client/lang.ts`, D-57).
- All 10 channels redesigned with meaningful titles (incl. "Favorite books"), richer copy and bespoke archetypes (D-55, D-56, D-57): Hero test-card + live `ChannelDirectory` + Almaty clock; Education vernier timeline (`2013—2024—`); Learning 5-band tuner + `BUS/WAVE/PULSE` + `// i use arch btw`; Life animated pixel synapse/wave/shuffling Anki visualizers (`Viz.astro`); Music genres + interactive artist selector above 3D vinyl arc (clears bottom rail); Films VHS rack; Books localized authors + spine-out library shelf; Projects Omarchy monograph; Future overcast horizon; Contact signal-lock patch panel.
- Full-height 3-row `Channel.astro` frame + fixed bottom `01..10` tuner rail (`ChannelRail.astro`); seamless channel transitions (no focus outline seam, HUD/rail pinned in view transitions); per-channel `[data-mask]` etching.
- Click-origin reactive FX (`src/client/clickfx.ts`), native-ASCII Omarchy pixel text (`src/client/etch.ts`), context-aware cursor reticle with 3-echo trail + hold-to-scan crosshair (`src/client/cursor.ts`), WebGL CRT degauss coil wave (`src/gl/display.ts`), live 6-bar HUD signal meter (`Hud.astro` + `readout.ts`), row scanline sweep (`src/styles/fx.css`), and dry Linux/IT easter eggs (`src/client/eggs.ts`).
- 3D shelves (D-54, D-56, D-57): vinyl arc, VHS rack flip, books spine-out pull-and-open, mouse-wheel item cycling, native `1/pixel` canvas backing store (9x faster post), auto-hidden off-shelf, 30 fps cap, custom reticle never overridden by grab cursor.
- WebGL field (D-55..D-57): 10 visible-at-rest worlds, non-latching tab-safe phosphor trail, GPU shader grain (removed animated SVG `feTurbulence` `.crt::after`), active-channel-only `readQuiet()`, 2-octave FBM, 9-tap bloom at dpr 1.
- Interactive top HUD: live session timecode (click = degauss), `‹ CH-nn NAME ▾ ›` stepper, 4-step `CRT` dial, `EN KK RU`, pointer-cell readout, `SND`/`FX`.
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
