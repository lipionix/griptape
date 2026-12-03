# Spec: 3D media shelves (films, albums, books)

Status: planned (backlog M-01..M-06). Read with `docs/blocks.md`, `docs/effects.md`, `docs/design.md`.

## What
- Three blocks: `films` (VHS cassettes), `albums` (vinyl: sleeve + disc), `books` (books). One shared renderer.
- Owner decision: NO real covers, posters or scans. Every object wears our own generated label/sticker: title + year + creator (director / artist / author) in Geist Mono, title may use Handjet when the label is >= 32 px on screen.
- Look: low-poly, not realistic. Rendered at field cell resolution and Bayer-dithered with the field ramp, so it reads as the same pixel screen. Grain/scanlines come from the existing display pass.

## Tech decision (D-24)
- Raw WebGL2 inside the existing field canvas, not three.js.
- Why: three r187 tree-shaken (renderer + box + cylinder + basic material + canvas texture) = 131 kB gz, measured 2026-12-03. That is 3x the whole 40 kB JS budget (`check:dist` counts lazy chunks too), and it needs a second WebGL context, which breaks the one-canvas rule.
- Geometry is trivial: boxes (cassette, sleeve, book block, covers), a flat cylinder (disc). Own code: `mat4` helpers + box/disc generators + one shader pair. Target <= 15 kB gz.
- Lazy: `effect: 'media3d'` on each block; the loader imports it when the section is within one viewport. Nothing loads on the first screen.

## Files
- `src/effects/media3d/index.ts`: Effect (mount/destroy); measures item rects, drives springs via `ctx.ticker`, hands a scene to the field.
- `src/gl/media.ts`: geometry, matrices, label atlas, draw call into the sim FBO (before dither). Exposed by `ScreenApi.setScene(scene | null)`.
- `src/gl/shaders.ts`: one extra program `mediaVert/mediaFrag` (flat + 1 directional light, quantised to 4 levels).
- `src/blocks/<id>/data.ts`: the items. `src/blocks/<id>/Block.astro`: the DOM list (the real UI).

## Data model
```ts
// shared type for the three blocks: src/blocks/media.ts (create with M-01)
import type { L10n } from '../i18n/l10n'
import type { Item } from './types'
export interface MediaItem extends Item {   // Item = { id (snake_case), tone?: 'ink' | 'signal' | 'phos' }
  title: string         // as published; proper name, not translated
  year: number
  creator: string       // director / artist / author, as published
  note?: L10n           // optional owner note, all 3 locales
}
```
- `src/blocks/<id>/data.ts`: `export const items = defineItems<MediaItem>('<id>', [...], 8)` (order = shelf order, max 8). Model: `docs/content.md`.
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
| VHS | spine-out on a shelf, sticker on spine | lift 1 cell + tilt 8° toward pointer | slides out, turns 90° to show the front label, tape window reels turn |
| Vinyl | sleeve face-on, sticker on sleeve | lift + tilt | disc slides out of the sleeve and spins (33 rpm look), centre label shows title |
| Book | spine-out, title on spine | lift + tilt | rotates to face, cover opens ~110°, first page shows note |
- Low poly: <= 200 triangles per object; bevels by geometry, not normal maps. Labels: one 512x512 atlas drawn with Canvas 2D after `document.fonts.ready`, nearest filtering.
- One object selected at a time; selecting another reverses the first.

## Motion
- Analog personality: critically damped springs (no overshoot > 4%), select 600-900 ms (`--dur-*` tokens, add when built). Hover tilt follows pointer only for `pointer: fine`.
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
- `media3d` chunk <= 15 kB gz; total JS still <= 40 kB gz (`check:dist`). Draw cost <= 1 ms/frame with 8 objects. Idle (no hover/select) = no extra draws.
- No new tests: `check:dist` already sees the blocks; check by hand at 1440/390, en/kk/ru, `?tier=static`, keyboard only.

## Open (owner)
- Item lists per block (title, year, creator, optional note). Decided: at most one red (`signal`) sticker per shelf.
