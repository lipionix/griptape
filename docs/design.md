# Design law

Concept: "broadcast terminal". Warm-white pixels on near-black, one red signal, a CRT you can still read. Tokens: `src/styles/tokens.css` (the only source of values). Gate: `pnpm check:style` (px, colours, gradients, inline style, literal text, radius, shadows).

## Palette (contrast on `--color-bg`)
- Text: `ink` 15.6, `ink-2` 7.9 (secondary), `ink-3` 5.9 (meta/HUD, smallest allowed). `ink-4` 3.7 = decoration only, never text.
- `signal` #ff3b1f 5.5: one accent. Uses: channel numbers `CH-nn`, current-language underline, brand mark, active rail tick, and `tone: 'signal'` highlights (KBTU, tuned learning band, Omarchy `01`, 3D write-protect tab/bookmark/sticker). Never red text on an `ink` chip (2.8).
- Field ramp `phos-0..3`. Under text the field is capped at `phos-0` (ink 13.5, ink-3 5.1 still pass).
- No other hues. Single exception: the <= 1 px red/blue fringe on lit canvas pixels and on Handjet display type (`.fringe`).
- Dark only. No light theme, no theme switch.

## Type
- Geist Mono: everything (body 16/1.55, `--measure` 62ch, HUD 12 px caps +0.08em).
- Handjet: h1/h2 only, >= 32 px, weight 500-700 at rest; may animate `wght` up to 800 (lock-in, hover), never below 400. Pinned ELGR=1/ELSH=2 in the subset (ELSH=0 is invisible).
- Same fonts in every locale. Sentence case for prose. Tabular figures for numbers in HUD.

## Grid and shape
- Unit 4 px: `calc(var(--spacing) * n)`. Raw px only as 0/1/2 px (hairline, focus ring) or in `@media`; other sizes get a token in `tokens.css`. Margins `--margin`, max width `--max-w`.
- Styling pattern: scoped `<style>` in the component, token values only. `global.css` only for reset, base, field, overlay and shared helpers. No utility classes, no inline `style=`. Gradients only via `global.css` helpers (`.brackets`, `.dotfill`).
- `--cell` = field pixel. Big chrome may snap to multiples of `--cell`.
- Radius 0 everywhere. No shadows. Hairlines `--color-line`, frames = corner brackets, not boxes.

## Channel frame and HUD anatomy
- Every block sits in `src/components/Channel.astro`: full-height 3-row broadcast frame (header strip `CH-nn` + title + dotted fill; centered full-width stage body; footer link `NEXT: CH-nn …`). Channels are a horizontal reel in `main#main` (scroll-snap). Fixed bottom bar (`src/components/ChannelRail.astro`) holds the site note and the `01..10` tuner rail.
- Top HUD (`src/components/Hud.astro`): brand mark + short name, live session clock (click triggers manual CRT degauss/glitch), interactive channel stepper `‹ CH-nn NAME ▾ ›`, interactive 4-step CRT intensity button (`CRT ▮▮▮▯`), `EN KK RU`, pointer-cell readout, `SND`/`FX` toggles.
- HUD text: Geist Mono 12 px, caps, `ink-2`/`ink-3`, decorative parts `aria-hidden`.

## Layers (back to front)
1. Field canvas (z-field): all heavy CRT lives here (bend, heavy scanlines, bloom, fringe, vignette, dither).
2. Content (z-content): crisp DOM text. No filters, blur or blend on text.
3. HUD (z-hud).
4. `.crt` overlay (z-overlay): the only layer above text. Capped: 1px scanline every 3px (15% x `--crt`), grain 6% x `--crt`, corner vignette. Plain alpha, no `mix-blend-mode`.
- `--crt` default 0.75; `?crt=` debug; `FX: OFF` removes overlay, motion and the field loop.

## Motion
- Two personalities, never mixed on one element: digital (steps, 8-30 fps: HUD, scramble) and analog (critically damped springs, `--ease-out`: cursor, field, anything the hand drives).
- Durations and easings only from tokens: enter `--dur-in` + `--ease-out`, leave `--dur-out` + `--ease-in` (arcmarumo values, D-35); feature tokens beside them. Springs critically damped, omega 7-16, except shelf tilt (D-47).
- Animate transform/opacity (and Handjet `wght`). List transition properties.
- Channel switch (same document only, `html[data-switch=next|prev]`, D-71): zero-snapshot directional CRT lock (`--dur-channel` 380 ms: 3 fast ~38 ms stepped micro-glitch beats -> `--ease-out` vertical-hold settle), compositor-only 1-frame blue sync flash + sweeping phosphor bar on `.crt`, plus synchronized GPU field tear/snow/tracking bar (`screen.tune()`). Cross-document loads crossfade (`--dur-out` / `--dur-in`). Reduced motion / FX off: none.
- Remote (`src/client/remote.ts`): keys (1-9, 0 for channel 10, PageUp/PageDown) and HUD CH menu jump like a TV; top-right solid CRT OSD plate (`--color-bg`, `1px` line, `2px` `--color-signal` right edge, stepped countdown bar) holds then fades (`--dur-osd` channels, `--dur-osd-egg` easter eggs with signal `[X/10]` badge). Tear only on real jumps/selection, never on plain scroll.
- `.glitch` hover (step-end, 360 ms): HUD-style labels and shelf captions only. The link or button is the hit area, not the glyphs.
- Cursor (`src/client/cursor.ts`): keep the real pointer untouched; pull the visual reticle toward the nearest interactive target within 4 cells, capped at half a cell; omega-24 spring moves corner brackets onto the hovered border box, 1 px outside it (D-42). Fine pointer + animated tier only; native cursor hides only after mount.
- Links: content links use `.print` (via `ExtLink`): hairline at rest, 2px bar prints in 6 steps. HUD links invert.
- Channel hand laws live in the field sim (D-53): one pointer law per channel. Off when the field does not animate.
- Channel titles type in and h2 `wght` locks 800 -> 600 on scroll (`Channel.astro`, CSS scroll timeline only, no JS).
- Intro: <= 1.4 s (`--dur-intro`), one line flash, skippable; see `docs/effects.md`.
- Photosensitivity: nothing changes luminance > 10% more than 3x/s, except the channel-switch glitch (D-32); reduced motion always disables it.

## Project overrides of the generic anti-slop rules
- All-caps letter-spaced mono labels (`CH-01`, `NEXT`, `FX: ON`) are allowed ONLY inside the HUD system (Channel strips, top HUD). Never as an eyebrow above a heading.
- The red square brand mark in the HUD is the single allowed "dot before text"; no other status dots.
- Grain/scanlines are allowed: heavy only in the canvas, capped in `.crt`. Nowhere else (no per-element noise).
- Handjet weight range 500-800 (generic rule says avoid 800): display type only.
- Text scramble is allowed on HUD text (`data-scramble`, once on enter) and Omarchy-style click/swap block-etch (`src/client/etch.ts`, D-56) on Handjet pixel display titles & shelf captions. Never on body prose.

## Bans (project-specific)
- Constant/looping glitch, RGB fringe on body text, flicker, fake loading percentages, Matrix-style green rain, VHS cliché stacks (tracking bars + chroma bleed + REC dot + date stamp).
- Rounded corners, shadows, glass, gradients outside the field/overlay, hue gradients, glow on UI.
- New colours outside tokens; raw hex or ad-hoc px/z/durations in components; utility classes; `transition: all`.
- Eyebrow labels, pill badges, emoji icons, decorative middle-dot chains, fake live indicators, hype copy, invented facts or social proof.
- Light theme. Second accent colour. Third font.
- Single-key shortcuts outside the channel remote (1-9, 0 for channel 10, PageUp/PageDown; off with FX OFF and inside inputs, WCAG 2.1.4); cursor tricks that hide the native cursor before the custom one works.

## How to add a visual element
1. Find the closest existing piece (Channel strip, HUD item, hero name) and reuse its classes/tokens.
2. Need a new value? Add a token in `tokens.css` with a comment, never inline.
3. Text over the field? `data-quiet` on the text. A tight inline backing only where contrast still fails without quiet (next/footer plates are gone).
4. Motion? Pick digital or analog, a `--dur-*` and an `--ease-*`; add a `FX: OFF` / reduced-motion state.
5. Check 1440 + 390 px, en/kk/ru (Kazakh letters, long Russian words), `?tier=static`.
6. Run the checklist below, then `pnpm verify`.

## Pre-commit checklist (every answer must be "no")
- A colour, radius, shadow, font or duration not from tokens?
- Text over lit field pixels, or text below the contrast table?
- Handjet under 32 px, or caps labels outside the HUD?
- Eyebrow, badge, emoji, decorative dot, hype or invented copy?
- Glitch/flicker/fringe outside the allowed places, or anything flashing > 3x/s?
- Broken at 390 px or in kk/ru, or unusable with `FX: OFF`?
- Looks like a generic dark template if you swap the name?
