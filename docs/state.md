# State

Updated: 2026-12-05 (session: CH-05 vinyl click-to-play, auto-switch & compact track button; CH-06 live-localized wrapped VHS labels in original retro dither style + localized directors; CH-08 inline hover reticle fix; CH-09 smooth 1:1 drag + `steps(1, end)` 8-bit Viking limbs + hard-throw explosion & `viking.explode` cue, D-79). Overwrite this file each session; keep it under 40 lines.

## Done
- Scaffold: Astro 7, TS 6, pnpm, plain CSS + tokens (D-21). i18n en/kk/ru, `/` picker, trilingual 404, instant in-place locale morph (`src/client/lang.ts`, D-57).
- All 10 channels redesigned with meaningful titles, richer copy and bespoke archetypes (D-55..D-58): Hero test-card + live `ChannelDirectory` + Almaty clock; Education vernier timeline (`2013—2024—`); Learning 5-band tuner + `BUS/WAVE/PULSE` + `// i use arch btw`; Life animated pixel visualizers (`Viz.astro`); Music retitled "Favorite artists & albums" with interactive artist selector above 3D vinyl arc; Films VHS rack; Books localized authors + spine-out shelf; Projects Omarchy monograph; Future overcast horizon + interactive 8-bit pixel Viking with drag, throw, bounce, hop, stepped tumble and comic impact poses (`Viking.astro`, `src/effects/viking/index.ts`, D-69, D-72); Contact signal-lock patch panel.
- Full-height 3-row `Channel.astro` frame (corner `.brackets` on `.col` so they frame scrolled content) + fixed bottom `01..10` tuner rail (`ChannelRail.astro`); zero-lag 380 ms directional CRT channel switch (`ch-tune`, GPU tear/snow/sync-bar via `screen.tune()`, D-71); per-channel `[data-mask]` etching.
- Click-origin reactive FX (`src/client/clickfx.ts`), hand-shaped field click stamps (per-hand distorted ring with soft-profiled `stampWave()`, trailing harmonic echo, local-field luminance coupling, impact core, D-66..D-68), Books loupe removed (D-67), layout-invariant `::after` overlay pixel etch (`src/client/etch.ts`, `src/effects/scramble/index.ts`, `src/styles/fx.css`), context-aware cursor reticle with 3-echo trail + hold-to-scan crosshair (`src/client/cursor.ts`), WebGL CRT degauss coil wave (`src/gl/display.ts`), live 6-bar HUD signal meter (`Hud.astro` + `readout.ts`), row scanline sweep (`src/styles/fx.css`), and dry Linux/IT easter eggs (`src/client/eggs.ts`).
- 3D shelves (D-54, D-56..D-58, D-75): full-width large unclipped 3D stages with 3D raycast click-to-select, crisp rim highlight, capability-gated 2D fallback (zero flash on load, CRT syncing placeholder), synchronous `tv:jump` + `ch-tune` canvas transitions, and fixed-height bottom deck (`MediaShelf.astro`, `MediaCards.astro`, `MediaDeck.astro`, `scene.ts`, `bookpages.ts`, `post.ts`) — Music borderless 5-artist strip + wide 5-vinyl fan (`shelf:select`/`shelf:play`), Films VHS rack, Books wide 7-book 3/4 showcase shelf with updated covers, page-count-proportional thickness (`pages -> bd`), flat 180° open spread at crisp 1:1 resolution with printed trilingual (`en`/`kk`/`ru`) quotes directly on the 3D paper textures and click-to-flip 3D page turns, 30 fps cap.
- Owner media (D-58): portrait in Hero (`dither`), KBTU facade in Education (`dither`), Omarchy fastfetch monitor in Learning (`crt`), Word Capture screenshot in Projects (`crt`), all EXIF-stripped in `src/assets/` with `.crt-frame` scanline/vignette grading.
- WebGL field (D-55..D-57): 10 visible-at-rest worlds, non-latching tab-safe phosphor trail, GPU shader grain (removed animated SVG `feTurbulence` `.crt::after`), active-channel-only `readQuiet()`, 2-octave FBM, 9-tap bloom at dpr 1.
- Interactive top HUD: live session timecode (click = degauss), `‹ CH-nn NAME ▾ ›` stepper, 4-step `CRT` dial, `EN KK RU`, pointer-cell readout, `SND`/`FX`.
- Page-open CRT boot (D-63): black cover + 1 px raster line opening to the frame (`.boot`, `--dur-boot`), `tv.boot` cue, every load, skipped in static/reduced motion/FX OFF and `?intro=0`.
- Sound system (D-59, D-61, D-76, D-77): lazy `src/client/sound/` (49 procedural 8-bit/CRT cues incl. Viking & Cyber SFX + seamless 16 s lofi retro ambient loop `ambient.ts` at `-28 dBFS` + 10 CH-05 vinyl tracks rendered in yielding slices, per-voice crossfades, 33 RPM spin-up/wind-down and ambient mute/restore), CRT speaker shaper + `-3 dBFS` limiter, prioritized anti-double-trigger wiring, `?debug` `window.__sound`.
- Deploy (D-73): `BASE_PATH` / subpath support across `astro.config.ts`, `withBase()`/`localePath()`, `lang.ts`, font CSS rewrite, `check-dist.mjs`, and `.github/workflows/deploy.yml` for GitHub Pages (`https://lipionix.github.io/griptape/`).
- Cyberpunk 2077 & secret hunt suite (D-61): WebGL Relic Malfunction + Blackwall Pulse (`display.ts`, `tape.ts`), Kiroshi Optics hold-to-scan telemetry (`cursor.ts`, `kiroshi.ts`), lazy Breach Protocol 4×4 mini-game with localized en/kk/ru copy, trapped keyboard focus and focus restoration (D-70, D-74), Contact holocall voice-wave (`contact/Block.astro`), and 10 discoverable UI easter egg triggers with `[X/10]` session hunt tracker in `eggs.ts`.

## In progress
- Nothing.

## Known issues
- fps only measured with software GL in headless Chrome.
- Live modal interaction was not visually checked because this host's Orca computer-use runtime is unavailable.
- kk machine-drafted (needs native review); `SITE_URL` unset.

## Next
1. B-08 kk native review (owner to arrange).
2. F-06 measure fps on a real integrated GPU; tune governor thresholds.
3. M-06 tune shelves at 390 px + lite tier; keyboard-only pass.
4. S-07 owner audition & mix pass; P-03/P-04 polish; release with owner approval.
