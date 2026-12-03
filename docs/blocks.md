# Blocks

A block = one channel on the page = one folder + one registry line + i18n keys.

## Add a block
Ids are snake_case `[a-z][a-z0-9_]*` (`education`, `side_projects`); the folder name equals the id.

1. `pnpm new:block <id>` (text block) or `pnpm new:block <id> --list` (items in `data.ts`). It creates `src/blocks/<id>/`, appends `import <id> from './<id>/block'` + the array entry to `src/blocks/index.ts` (move the entry to change the channel number), and adds `<id>.*` keys to every locale. `check:dist` fails on any other registry form.
2. Fill content per `docs/content.md`: UI words in JSON, lists/facts in `data.ts`, unknown facts `TODO(owner)`.
3. Edit `Block.astro` markup: props `{ locale }`, prose inside `data-quiet`, scoped `<style>` with tokens only (`docs/design.md`).
4. `pnpm verify` until green (no new test: `check:dist` already checks it renders with a heading in all locales).
5. Same commit: `CHANGELOG.md` `[Unreleased]` line, tick the `docs/backlog.md` item, update `docs/state.md`.

## Contract (`src/blocks/types.ts`)
- `id`: stable anchor `#id`, snake_case, never renamed after release.
- `titleKey`: rendered as the block `<h2>` in the Channel header (Handjet).
- `ownHeading: true`: the block renders its own heading (hero `<h1>`); Channel then shows the title in the HUD only. Only one `<h1>` per page.
- `program?: FieldProgram` (`src/lib/program.ts`): `noise scan rain rings level speed` (0..1) and `hand` (D-53). Field look while the block is centred.
- `effect?: '<name>'`: lazy `src/effects/<name>/index.ts` (see `docs/effects.md`).

## Content rules
- Facts, `TODO(owner)`, links, images: `docs/content.md`. Privacy: `AGENTS.md`. Link text says where it goes.
- Layout inside the body: `calc(var(--spacing) * n)`, `--measure` for prose, mobile first (390 px).

## Planned blocks (brief)
`hero` (done), `education` (done), `learning` (done), `life` (done), `albums` (done), `films` (done), `books` (done), `projects` (done), `future` (done), `contact` (done: mailto, GitHub, Telegram, privacy note). Order = this list. Shelves: `docs/specs/media-3d.md`. No cover images yet.
