# Blocks

A block = one channel on the page = one folder + one registry line + i18n keys.

## Add a block
1. `src/blocks/<id>/block.ts`:
   ```ts
   import { defineBlock } from '../types'
   import Block from './Block.astro'
   export default defineBlock({ id: '<id>', titleKey: '<id>.title', navKey: '<id>.nav', component: Block })
   ```
2. `src/blocks/<id>/Block.astro`: props `{ locale }` (`BlockProps`), `const t = useT(locale)`, markup only. Wrap prose in an element with `data-quiet`.
3. Add one import + one array entry in `src/blocks/index.ts` (position = channel number).
4. Add `<id>.title`, `<id>.nav` and body keys to `en.json`, then `kk.json`, `ru.json` (see `docs/i18n.md`).
5. `pnpm verify`. No test for the block: `check:dist` already checks it renders with a heading in all locales.

## Contract (`src/blocks/types.ts`)
- `id`: stable anchor `#id`, kebab-case, never renamed after release.
- `titleKey`: rendered as the block `<h2>` in the Channel header (Handjet).
- `ownHeading: true`: the block renders its own heading (hero `<h1>`); Channel then shows the title in the HUD only. Only one `<h1>` per page.
- `program?: FieldProgram` (`src/lib/program.ts`): `noise scan rain rings level speed`, 0..1. Field look while the block is centred.
- `effect?: '<name>'`: lazy `src/effects/<name>/index.ts` (see `docs/effects.md`).

## Content rules
- Facts only from the owner; otherwise `TODO(owner): <what is needed>` in all three JSON files.
- No private identifiers, phone, address, grades. External links: `rel="noopener"`, visible text says where they go.
- Layout inside the body: 4 px grid tokens, `--measure` for prose, mobile first (390 px).
- Images: `public/img/`, `alt` via `t()`, width/height set, no stock imagery.

## Planned blocks (brief)
`hero` (done), `education`, `learning`, `life`, `projects`, `future`, `contact` (mailto + privacy statement). Order = this list.
