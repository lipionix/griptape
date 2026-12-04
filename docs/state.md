# State

Updated: 2026-12-04 (session: GitHub Pages project subpath + Actions deploy (D-73); earlier: stepped 8-bit Viking sprite reactions (D-72), zero-lag 380 ms directional CRT channel switch + GPU snow/sync-bar (D-71), Breach Protocol cursor visibility (D-70)). Overwrite this file each session; keep it under 40 lines.

## Done
- Scaffold: Astro 7, TS 6, pnpm, plain CSS + tokens (D-21). i18n en/kk/ru, `/` picker, trilingual 404, instant in-place locale morph (`src/client/lang.ts`, D-57).
- All 10 channels redesigned with meaningful titles, richer copy and bespoke archetypes (D-55..D-58): Hero test-card + live `ChannelDirectory` + Almaty clock; Education vernier timeline (`2013—2024—`); Learning 5-band tuner + `BUS/WAVE/PULSE` + `// i use arch btw`; Life animated pixel visualizers (`Viz.astro`); Music retitled "Favorite artists & albums" with interactive artist selector above 3D vinyl arc; Films VHS rack; Books localized authors + spine-out shelf; Projects Omarchy monograph; Future overcast horizon + interactive 8-bit pixel Viking with drag, throw, bounce, hop, stepped tumble and comic impact poses (`Viking.astro`, `src/effects/viking/index.ts`, D-69, D-72); Contact signal-lock patch panel.
- Full-height 3-row `Channel.astro` frame + fixed bottom `01..10` tuner rail (`ChannelRail.astro`); zero-lag 380 ms directional CRT channel switch (`ch-tune`, GPU tear/snow/sync-bar via `screen.tune()`, D-71); per-channel `[data-mask]` etching.
- Click-origin reactive FX (`src/client/clickfx.ts`), hand-shaped field click stamps (per-hand distorted ring with soft-profiled `stampWave()`, trailing harmonic echo, local-field luminance coupling, impact core, D-66..D-68), Books loupe removed (D-67), layout-invariant `::after` overlay pixel etch (`src/client/etch.ts`, `src/effects/scramble/index.ts`, `src/styles/fx.css`), context-aware cursor reticle with 3-echo trail + hold-to-scan crosshair (`src/client/cursor.ts`), WebGL CRT degauss coil wave (`src/gl/display.ts`), live 6-bar HUD signal meter (`Hud.astro` + `readout.ts`), row scanline sweep (`src/styles/fx.css`), and dry Linux/IT easter eggs (`src/client/eggs.ts`).
- 3D shelves (D-54, D-56, D-57, D-58): vinyl arc, VHS rack flip, books spine-out pull-and-open with official covers/posters (original-language editions for books) on both 3D textures (`textures.ts`, `canvas.ts`) and static fallback cards (`MediaShelf.astro`), mouse-wheel item cycling, native `1/pixel` canvas backing store, 30 fps cap.
- Owner media (D-58): portrait in Hero (`dither`), KBTU facade in Education (`dither`), Omarchy fastfetch monitor in Learning (`crt`), Word Capture screenshot in Projects (`crt`), all EXIF-stripped in `src/assets/` with `.crt-frame` scanline/vignette grading.
- WebGL field (D-55..D-57): 10 visible-at-rest worlds, non-latching tab-safe phosphor trail, GPU shader grain (removed animated SVG `feTurbulence` `.crt::after`), active-channel-only `readQuiet()`, 2-octave FBM, 9-tap bloom at dpr 1.
- Interactive top HUD: live session timecode (click = degauss), `‹ CH-nn NAME ▾ ›` stepper, 4-step `CRT` dial, `EN KK RU`, pointer-cell readout, `SND`/`FX`.
- Page-open CRT boot (D-63): black cover + 1 px raster line opening to the frame (`.boot`, `--dur-boot`), `tv.boot` cue, every load, skipped in static/reduced motion/FX OFF and `?intro=0`.
- Sound system (D-59, D-61): lazy `src/client/sound/` (49 procedural 8-bit/CRT cues incl. Viking & Cyber SFX + seamless 16 s lofi retro ambient loop `ambient.ts` at `-28 dBFS` with smooth CRT sleep/wake fades), CRT speaker shaper + `-3 dBFS` limiter, prioritized anti-double-trigger wiring, `?debug` `window.__sound`.
- Deploy (D-73): `BASE_PATH` / subpath support across `astro.config.ts`, `withBase()`/`localePath()`, `lang.ts`, font CSS rewrite, `check-dist.mjs`, and `.github/workflows/deploy.yml` for GitHub Pages (`https://lipionix.github.io/griptape/`).
- Cyberpunk 2077 & secret hunt suite (D-61): WebGL Relic Malfunction + Blackwall Pulse (`display.ts`, `tape.ts`), Kiroshi Optics hold-to-scan telemetry (`cursor.ts`, `kiroshi.ts`), lazy Breach Protocol 4×4 hex mini-game with native cursor fallback above the modal (D-70), Contact holocall voice-wave (`contact/Block.astro`), and 10 discoverable UI easter egg triggers with `[X/10]` session hunt tracker in `eggs.ts` (signal meter click / dot hold -> Breach, dot 3× -> TTY1, `~/cwd` 3× -> sudo root, clock 3× -> 2077, CRT 5× -> Relic, hero portrait dblclick -> ping, `.arch` 3× -> Vim `:q!`, Viking 5× -> Wake Up, Contact privacy 3× -> `rm -rf`, footer 2× -> Blackwall).

## In progress
- Nothing.

## Known issues
- fps only measured with software GL in headless Chrome.
- Breach Protocol has English-only game text and no dialog focus management (`src/client/breach.ts`).
- Live modal interaction was not visually checked because this host's Orca computer-use runtime is unavailable.
- kk machine-drafted (needs native review); `SITE_URL` unset.

## Next
1. S-07 owner audition & mix pass on laptop speakers, phone, and headphones via `?debug` `window.__sound`.
2. M-06 tune shelves at 390 px + lite tier; keyboard-only pass.
3. P-05 Breach Protocol dialog focus and localized text.
4. Release: acceptance, `docs/release.md`, `docs/ai-evidence.md`, tag `v1.0.0` (owner go).
