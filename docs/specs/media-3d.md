# Spec: 3D media shelves (films, albums, books)

Status: base built (M-01/M-02, three.js W-07, D-34); blocks M-03..M-06 wait for owner lists. Demo: `pnpm dev` -> `/demo/media/`. Read with `docs/blocks.md`, `docs/effects.md`, `docs/design.md`.

## What
- Three blocks: `films` (VHS cassettes), `albums` (vinyl: sleeve + disc), `books` (books). One shared renderer.
- Owner decision: NO real covers, posters or scans. Every object wears our own generated label/sticker: title + year + creator (director / artist / author) in Geist Mono, title may use Handjet when the label is >= 32 px on screen.
- Look: low-poly, not realistic. Rendered at field cell resolution and Bayer-dithered with the field ramp, so it reads as the same pixel screen. Grain/scanlines come from the existing display pass.

## Tech decision (D-34, replaces D-24/D-28)
- three.js 0.187 in a lazy chunk (`scene.ts` + `models.ts` + `post.ts` + three, ~130 kB gz). `index.ts` (DOM, springs) is small and loads with the effect; it imports `./scene` only once a shelf is within one viewport (`effects/loader.ts`).
- One fixed transparent canvas `.shelf3d` (`--z-shelf`, under content, over the field) shared by every shelf: the documented one-canvas exception. It exists only after a shelf comes near.
- Render: each `.slot` rect is a viewport/scissor in a low-res target (pixel = half a field cell), then a post pass Bayer-dithers to the phosphor ramp, keeps red stickers as signal, adds grain (`post.ts`, shared `bayer8`).
- Look: procedural studio softbox (`PMREMGenerator`) + 3-point lighting, telephoto camera (fov 14) with narrow-slot auto-pullback, ACES/gamma + 1-texel silhouette rim + Sobel crease boost in `post.ts` (no boiling per-element noise).
- Demand rendering: draws only while a spring moves, a reel/disc spins, or on capture-scroll/resize; full 2D culling + clipped scissors to `.row`, `.channel`, and `--hud-h`; `pause()` halts off-screen shelves.
- Budgets in `check:dist`: first-screen/all other JS <= 40 kB gz; 3D chunk <= 180 kB gz.

## Files
- `src/components/MediaShelf.astro` (+ `MediaCards.astro`, `MediaDeck.astro`): full-width 3D stage + compact fixed-height bottom deck (`Title (Year)`, creator, note, `01/N` counter, `‹ [ action ] ›`); no bulky item lists (`albums` keeps a 5-artist jump bar above the vinyl crate), audio-ready `shelf:select`/`shelf:play`, capability-gated static fallback cards (`.cards` hidden from frame 0 when JS+FX+3D-capable; CRT `[Syncing signal...]` placeholder until `data-live`; `data-fallback` reveals `.cards` on runtime failure); carries `data-effect="media3d"`.
- `src/effects/media3d/`: `index.ts` (springs, synchronous `tv:jump` flush/hide so `.shelf3d` never ghosts across channels and animates in lockstep with `vcr.css` `ch-tune`, `pause()` auto-stop for `shelf:play`), `input.ts` (drag/wheel + 3D raycast pick: clicking another model selects it, clicking active toggles inspect, clicking left/right pages of an open book flips quotes), `scene.ts` (studio softbox env, `Raycaster` picking, per-kind camera `z` with unclipped headroom, wide 5-vinyl Cover Flow fan, VHS pull-forward rack, all-7-book 3/4 showcase shelf with full-size parting neighbors, flat 180° open spread at crisp 1:1 resolution, and 3D page-turn leaf), `models.ts` (page-count-driven book thickness `pages -> bd`), `bookpages.ts` (high-contrast 768×1024 printed left frontispiece + right auto-fit quote page textures), `textures.ts`, `post.ts`.
- `src/blocks/<id>/data.ts`: the items. `src/blocks/<id>/Block.astro`: the DOM list (the real UI).

## Data model
```ts
// src/blocks/types.ts
export interface MediaItem extends Item {   // Item = { id (snake_case), tone?: 'ink' | 'signal' | 'phos' }
  title: string | L10n  // albums: as published. films/books: official title; en transliterates if none; kk uses ru if none
  year?: number         // omit only for a body of work, not one edition
  creator: string       // director / artist / author, as published
  note?: L10n           // optional owner note, all 3 locales
}
```
- `src/blocks/<id>/data.ts`: `export const items = defineItems<MediaItem>('<id>', [...], 12)` (order = shelf order, max 12, same as other lists). Model: `docs/content.md`.
- Red sticker: `tone: 'signal'` on at most ONE item per shelf; `defineItems` fails the build otherwise. Default label tone `ink`.
- Titles/creators live in `data.ts`, never in `.astro`. UI text goes through `t()`.
- Facts come from the owner only; until then one `TODO(owner)` item.

## DOM (accessible baseline, always rendered)
- `<ul>` of `<li><button aria-expanded aria-controls>` with visible `title (year), creator` text (no middle-dot chains). Detail panel `<div id role="region" data-quiet>` shows the note (`pick(item.note, locale)`).
- Keyboard: Tab/Shift+Tab between items, Enter/Space selects, Esc closes. No single-key shortcuts. Focus ring = `--color-ink`.
- The canvas only draws; hit testing is the DOM. Each button rect is a slot: the object is drawn behind it, the button background stays transparent.
- Text never over lit pixels: labels are part of the object; the list text and panel carry `data-quiet`.

## Objects
| Kind | Rest | Hover/focus | Select |
|---|---|---|---|
| VHS | wide tape, big window, sticker on the shell | lift + tilt toward pointer (yaw ~0.55 rad, pitch ~0.35, roll ~0.12) | slides out, turns to the front label, reels turn |
| Vinyl | square sleeve, disc readable beside it | lift + same tilt | disc slides out and spins (33 rpm look) |
| Book | narrow spine, thick page block | lift + same tilt | rotates to face, cover opens ~110°, first page shows note |

- Layouts differ in `MediaShelf.astro`: vhs is one wide baseline row; vinyl is fewer large square cells; books are packed narrow spines. At max-width 560px each kind is its own scroll-snap row; card proportions stay different.
- Low poly: rounded boxes + cylinders, bevels by geometry. Labels: Canvas 2D textures (title, creator line) after `document.fonts.ready`, nearest filtering.
- One object selected at a time; selecting another reverses the first.

## Motion
- Springs, substepped so low fps never explodes. Select `s` critically damped, omega 7. Hover lift `h` critically damped, omega 18 (`2 * w`). Tilt `tx`/`ty` omega 26, damping `1.35 * w` (slight overshoot). Tilt follows the pointer while hover rises (not scaled only by `h`) and returns to 0 when the pointer leaves. Full-deflection gain: yaw ~0.55 rad, pitch ~0.35, roll ~0.12 from `tx`. A clamped pointer-delta kicks `v.tx`/`v.ty` (goal clamped about -1.2..1.2). Pointer tilt only for `pointer: fine` on the full tier. Draws when `scrollX`/`scrollY` or `main#main` `scrollLeft`/`scrollTop` change.
- Nothing flashes; spin is constant speed, no strobe.

## Tiers and fallbacks
| Case | Behaviour |
|---|---|
| full | as above, 60 fps cap |
| lite / coarse pointer | no pointer tilt, select animation shortened, horizontal scroll-snap row, <= 4 objects animate |
| static, reduced motion, FX OFF, no WebGL | no 3D: CSS label cards (flat sticker look, tokens only), selection just shows the panel |
| context loss | same as static, no errors |
- Mobile 390 px: one row, scroll-snap, panel below the row; no hover states.

## Budget and checks
- `media3d` entry small; three chunk <= 180 kB gz, other JS <= 40 kB gz (`check:dist`). Idle (no hover/select/scroll) = no draws.
- No new tests: `check:dist` already sees the blocks; check by hand at 1440/390, en/kk/ru, `?tier=static`, keyboard only.

## VCR
- Insert deck removed by the owner (drop target, Insert button, `vcr:play`, per-tape field override). Selecting a film on the shelf stays. Channel-switch glitch in `vcr.css` is separate and stays.

## Open (owner)
- Cover images stay off until he adds them. At most one red (`signal`) sticker per shelf. No sticker is red yet: he did not pick a main item.
