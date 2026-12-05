# Effects and the field

## Rules
- Use `ticker.add(fn, { fps })` from `src/lib/ticker.ts`; never your own rAF/interval. Unsubscribe in `destroy()`.
- Never create a canvas or WebGL context. Change the field with a block `program`, or extend `src/gl/shaders.ts` uniforms. Only exception: the lazy three.js shelf canvas of `media3d` (D-34).
- Respect `ctx.tier` and `ctx.reducedMotion`. Static tier loads no effects at all.
- Effect chunk <= 15 kB gz (the lazy three chunk of `media3d` has its own 180 kB budget, D-34). Pause when off-screen (`pause/resume`).
- Free listeners, timers, DOM changes in `destroy()` (restore original text).

## Effect lifecycle (`src/effects/types.ts`)
```ts
interface Effect { mount(el, ctx): void | Promise<void>; pause?(); resume?(); destroy() }
type EffectFactory = () => Effect   // default export of src/effects/<name>/index.ts
```
`ctx = { tier, reducedMotion, tokens, ticker, locale, field }`. `field()` = live field or undefined; `glitch()` = 0.4 s VCR tear (`src/lib/field.ts`); re-check every frame. `el` = the block's `<section>`.

## Add an effect
1. `src/effects/<name>/index.ts` default-exporting an `EffectFactory` (copy `scramble/`).
2. In the block: `effect: '<name>'`. The loader (`effects/loader.ts`) imports it when the section is within one viewport.
3. Check `?tier=full`, `?tier=static`, `FX: OFF`. `pnpm verify` + `pnpm test:smoke`.

## Field programs
- `FieldProgram` (`src/lib/program.ts`): weights `noise`, `scan`, `rain`, `rings`, `level`, `speed`, plus `hand` (D-53).
- Hands, one per channel, in `src/gl/sim.ts` (visible at rest + reactive to pointer): `lamp` (corner crosshairs + 2D rubber-sheet wave wake in `uPrev.g/.a` + idle ghost), `ruler` (vernier graduation rail + sine carrier + caliper), `tune` (logic-analyzer packet bus resonating on `[data-tune]`), `radar` (topographic elevation contours + rotating sonar sweep), `groove` (LP micro-grooves + rotating specular bowtie; `groove.rate` syncs 3D vinyl), `head` (35mm film-gate sprockets + telecine sweep + pointer-Y tracking shear), `page` (dotted ledger + drifting page light), `lens` (architectural blueprint grid bent by Jesper Landberg gravitational lens + Einstein ring), `weather` (Nordic wind streamlines + low-pressure vortex), `lock` (dual-trace Lissajous wave snapping to phase-locked horizontal carrier bars on `#contact a` hover).
- A hand fades in about 400 ms. Hands are off when the field is not animating (static, reduced motion, FX off). Click stamps echo the hand, never a plain square and never an icon (`src/gl/stamp.ts`): one expanding ring whose radius is distorted by that channel's own law — noise ripple (lamp), graduation ticks (ruler), square bus wave (tune), rotating sonar lobes (radar), micro-grooves + strong harmonic ring (groove), wide telecine jitter (head), stipple + wobble (page), gravitational pull (lens), wind swirl (weather), Lissajous lobes (lock). The ring launches fast and eases out with a crisp leading edge and feathered trailing wake (`stampWave()`), a fainter trailing harmonic echo, luminance modulated by local field phosphor, and a 1–2 cell impact core (~0.12 s).
- New look = new numbers or a hand. A new pattern weight is one more term in `shaders.ts` + `program.ts`.

## Quiet zones and masks
- `[data-quiet]`: field capped at level 1 (`phos-0`) inside, released over ~4 cells. `data-quiet="display"`: cap level 2 (big type).
- Max 16 visible rects (`MAX_QUIET`). Empty rects are skipped. Measured on resize, ResizeObserver and any scroll (the reel and a channel's own scroller), then mapped through the CRT bend. The name mask uses the same events, so the hero echo does not stay on later channels.
- No opaque plate under text. `data-quiet` is the contrast tool. `Back to top` keeps its corner brackets, locked in once during intro; reduced motion/FX OFF show them static.
- `[data-mask]`: visible element text in the active channel rasterised with its real font into a cell mask, drawn one cell down-right (Hero name, Education years, Projects title, Future horizon).

## Boot (F-01)
- Runs on every page load. Head script in `Base.astro` sets the `html[data-intro]` flag before paint; skipped with FX off, reduced motion, `#hash`, `?tier=static`, `?intro=0`.
- CSS (`src/styles/motion.css`): `.boot` black cover (`--z-boot`) holds, a 1 px raster line opens to a full frame (`--dur-boot` 640 ms), then cover and raster fade; field clip opens at 40% of `--dur-boot`, chrome/text fade in from 45% of `--dur-intro`. Ends visible even without JS.
- Field: `uIntro` (0..1 over 1.2 s) fades the dither in and etches `[data-mask]` in Bayer order; its clock starts at field mount, not at first paint.
- `boot.ts` ends the flag on key/pointer/wheel, static tier, `animationend` of `intro-show` (the last CSS animation) or a 2.5 s safety timeout.
- Sound: if audio is already allowed, `startSound()` plays `tv.boot` while `data-intro` is set; otherwise the boot is silent until the first gesture.

## Tape and persistence (W-02, W-03)
- `src/gl/tape.ts` -> display `uTape` (rewind, catch, tear, seed). Rewind reads `main#main` `scrollLeft` (window `scrollY` only if that reel is missing): 0 below 2500 px/s, 1 at 9000; bands shift, lit cells smear 4 cells, bottom 4.5% shears (head switch); stopping after a rewind triggers a 0.36 s stepped frame catch. Channel jumps call `screen.tune()` (`uTape.z > 0`: `tape.resetScroll()`, 0.38 s GPU tear, phosphor static burst, 1-frame blue sync flash, sweeping tracking bar, deferred mask raster); `FieldHost.glitch()` (`uTape.z < 0`, shelves/lang/eggs) runs only a subtle horizontal band tear.
- `src/gl/targets.ts` ping-pongs two sim textures; the sim reads last frame (`uPrev`) and keeps cells >= level 3 at `0.86^(dt*60)` (trails for lamp, stamps, crests, shelf objects). Quiet caps still apply. Off in static frames.

## HUD readout
- `src/client/readout.ts`: pointer position in field cells, digits only, 15 fps on the shared ticker. Hidden when FX is off, tier is static, reduced motion is on, or the pointer is coarse. Also hidden below 560 px.

## Viking (D-69, D-72)
- `src/effects/viking/` renders pointer drag (1:1 in `pointermove`) and physics motion smoothly at full rate, while all internal sprite animations stay discrete 8-bit (10 fps 4-frame `steps(1, end)` torso/axe/shield/pedaling-leg poses, 8 fps walk, 15° drag tilt snaps, 90° tumble snaps). No eased limb motion.
- Hard-throw easter egg: slamming the Viking after a hard whip (`>= 1500 px/s` release, `>= 1450 px/s` impact, `>= 850 px/s` normal) triggers an 8-bit explosion (16 square pixel debris snapped to 4 px on `ctx.ticker` at 12 fps, single-beat square burst, 3-step arena shake, `field()?.glitch()`, `hud:spike`, `viking.explode`), then respawns cleanly after 1.6 s.
- The static sprite remains the complete fallback; reduced motion does not mount the effect.

## Sound (D-59)
- Opt-in HUD `SND` toggle (`prefs.sndOn`, default off; `data-waiting` blinks until first gesture). Lazy `src/client/sound/`: pure procedural retro/8-bit + CRT hardware PCM synthesis (0 audio files, 0 deps, 40 cues across UI, broadcast, 3D shelves, channel widgets, easter eggs, and activity-only `bed.room`). CH-05 vinyl rendering yields in short slices so track generation does not monopolize the main thread.
- Signal chain: `ui`/`fx`/`bed` -> `master` -> CRT speaker shaper (`HPF 100 Hz`, `LPF 8.5 kHz`, soft clip) -> `-3 dBFS` limiter -> `AnalyserNode` (`--snd` 0..1 at 30 fps on `ticker`). Silent at rest; tab-hide suspend + iOS `interrupted` resume; `?debug` exposes `window.__sound`. Specs: `docs/specs/sound.md`, `docs/specs/sound-cues.md`, `docs/specs/sound-engine.md`.

## Performance
- Budget: sim + display <= 3 ms/frame on an integrated GPU at 1080p.
- Governor (full tier): average frame > 20 ms for 2 s -> fps 30 -> DPR 1 -> bloom/bend off. Never touches `--cell`.
- `?debug` exposes `window.__field()` -> `{ tier, reason, fps }`.
