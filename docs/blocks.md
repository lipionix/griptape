# Blocks

A block = one channel on the page = one folder + one registry line + i18n keys.

## Add a block
Ids are snake_case `[a-z][a-z0-9_]*` (`education`, `side_projects`); the folder name equals the id.

1. `src/blocks/<id>/block.ts`:
   ```ts
   import { defineBlock } from '../types'
   import Block from './Block.astro'
   export default defineBlock({ id: '<id>', titleKey: '<id>.title', navKey: '<id>.nav', component: Block })
   ```
2. `src/blocks/<id>/Block.astro`: props `{ locale }` (`BlockProps`), `const t = useT(locale)`. Wrap prose in an element with `data-quiet`. Style in a scoped `<style>` with tokens only (`docs/design.md`: no utility classes, no raw px, no literal text).
3. In `src/blocks/index.ts` add exactly `import <id> from './<id>/block'` and one array entry (position = channel number). `check:dist` fails on any other form.
4. Add `<id>.title`, `<id>.nav` and body keys to `en.json`, then `kk.json`, `ru.json` (see `docs/i18n.md`).
5. `pnpm verify`. No test for the block: `check:dist` already checks it renders with a heading in all locales.
6. Same commit: `CHANGELOG.md` `[Unreleased]` line, tick the `docs/backlog.md` item, update `docs/state.md`.

## Contract (`src/blocks/types.ts`)
- `id`: stable anchor `#id`, snake_case, never renamed after release.
- `titleKey`: rendered as the block `<h2>` in the Channel header (Handjet).
- `ownHeading: true`: the block renders its own heading (hero `<h1>`); Channel then shows the title in the HUD only. Only one `<h1>` per page.
- `program?: FieldProgram` (`src/lib/program.ts`): `noise scan rain rings level speed`, 0..1. Field look while the block is centred.
- `effect?: '<name>'`: lazy `src/effects/<name>/index.ts` (see `docs/effects.md`).

## Content rules
- Facts, `TODO(owner)` and privacy: `AGENTS.md` (Content and locale rules). External links: `rel="noopener"`, visible text says where they go.
- Layout inside the body: `calc(var(--spacing) * n)`, `--measure` for prose, mobile first (390 px).
- Images: `public/img/`, `alt` via `t()`, width/height set, no stock imagery.

## Planned blocks (brief)
`hero` (done), `education`, `learning`, `life`, `projects`, `future`, `contact` (mailto + privacy statement). Order = this list.
