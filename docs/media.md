# Photos and images

How owner photos get onto the site. Content model and alt rules: `docs/content.md`. Gate: `pnpm check:media` (in verify).

## Add a photo
1. `pnpm media:add <block_id> <file> [name]` (e.g. `pnpm media:add projects ~/shot.HEIC robot-arm`).
   - Auto-rotates, strips ALL metadata (EXIF, GPS, XMP), caps the long edge at 2400 px, writes `src/assets/<block_id>/<kebab-name>.jpg` (`.png` only for alpha).
   - Prints the `import` line and a `photo: { src, alt }` snippet for `src/blocks/<block_id>/data.ts`.
2. Paste the snippet; the item type gets `photo?: Photo` (`src/blocks/types.ts`).
3. Write `alt` in en, kk, ru from the owner's description (what it shows, not "image of"). Unknown: `TODO(owner)`.
4. Render with `src/components/Figure.astro`; `pnpm verify`.

## Rules
- Originals only in `src/assets/<block_id>/`, never in `public/` (only `og.png`, `favicon.svg` live there).
- No stock photos, no photos showing private documents, addresses, plates or grades. Official covers/posters for shelves live in `src/assets/{albums,films,books}/` (D-58).
- `sharp` comes with Astro (resolved through `astro`, `scripts/sharp.mjs`, D-36); no image deps.

## Figure
| Prop | Use |
|---|---|
| `src`, `alt`, `locale` | required; alt is `L10n` |
| `width` | largest rendered CSS px (default 720); widths 0.5x / 1x / 2x generated as AVIF + WebP (+ jpg fallback) |
| `sizes` | override when the layout is not "full width up to `width`" |
| `eager` | only the hero image: eager + `fetchpriority="high"`; all others lazy |
| `treatment` | `mono` (grayscale), `dither` (high-contrast mono + half-cell screen-door `.dither-mask` + `.crt-frame`), `crt` (terminal phosphor grade + `.crt-frame`), `none` |
| `caption` | optional `L10n` |

## Gate (`scripts/check-media.mjs`)
- No images in `public/` except og/favicon; images under `src/` only in `src/assets/`.
- kebab-case file names; jpg/png/webp only; <= 1.5 MB; long edge <= 2400 px.
- No EXIF/XMP/IPTC (GPS lives there): re-add with `pnpm media:add`.
- Alt text: `Figure` requires it per locale, `pick()` fails on empty, `check:dist` fails any `<img>` without alt.
