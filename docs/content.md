# Content model

How the owner's information is stored. Read before adding or changing any personal content.

## Where things live
| What | Where | Example |
|---|---|---|
| UI words (titles, nav, labels, buttons, a11y text) | `src/i18n/<locale>.json`, key `<block_id>.<name>` | `education.title` |
| One-off block prose (a bio paragraph) | same JSON files | `hero.lead` |
| Lists (schools, projects, films...) and their facts: years, URLs, images, tones | `src/blocks/<id>/data.ts` via `defineItems` | `items[0].url` |
| Per-item text (titles, descriptions, alt text) | in the item, typed `L10n` = `{ en, kk, ru }` | `title: { en: 'KBTU', kk: 'ҚБТУ', ru: 'КБТУ' }` |
| Images | `src/assets/<block_id>/<name>.<png|jpg|webp>`, imported in `data.ts` | `import shot from '../../assets/projects/shot.png'` |
- Never put text, URLs or lists in `.astro` (gate: `check:style`). Never put arrays in the JSON files (gate: `check:i18n`).
- Proper names stay as published, but still use `L10n` when the official form differs per language (KBTU / ҚБТУ / КБТУ).

## Owner info map (where to edit when asked)
| Request | Edit |
|---|---|
| bio / about me | `hero.lead` (+ `meta.description` if the one-liner changes) in all 3 JSON |
| city / university line | `hero.meta` |
| name | `site.name`, `site.short`, `meta.title` (owner only) |
| education, projects, hobbies, plans, contact | that block's `data.ts` or `<id>.*` keys; block missing? `pnpm new:block` (`docs/blocks.md`) |
| footer | `site.footer` |

## Lists (`data.ts`)
- `defineItems<Entry>('<id>', [...], max?)` checks when the site builds: snake_case unique ids, <= 12 items, at most one `tone: 'signal'`, `url`/`href` start with `https://`, `mailto:` or `TODO(owner)`.
- `Entry extends Item` (`src/blocks/types.ts`); add only the fields the block renders. Order in the array = order on the page.
- Render text with `pick(item.title, locale)` (`src/i18n/l10n.ts`): empty text fails the build.

## Links and images
- Outbound links: `src/components/ExtLink.astro` (`https://` opens a new tab with `rel="noopener"`, `mailto:` stays, `TODO(owner)` renders as text). `check:dist` fails an external `<a>` without `rel`.
- Images: `src/components/Figure.astro` only (`<img>` is banned). `alt` is required per locale and describes the content, not "image of". Rendered monochrome; 1x + 2x WebP generated. Source <= 2400 px wide; no stock photos, no real covers/posters.

## Placeholders
- Unknown fact: `TODO(owner): <what is needed>` in every locale (or as the `url`). Never guess. List them in your summary.
- `check:dist` counts them; `RELEASE=1 pnpm verify` fails while any remain.
- Agents may write UI words and translate the owner's text; facts (dates, grades, names, links, awards) come only from the owner.

## Translation status
- en is the source. ru and kk are written by agents; the owner proofreads ru.
- kk is machine-drafted until a native speaker checks it. `src/i18n/review.json` `kk_reviewed` lists the groups (block ids, `site`, `meta`, `notfound`) that were checked. Only the owner adds ids. When you change kk text of a listed group, remove it from the list in the same commit.
- `check:i18n` warns (fails with `RELEASE=1`) on kk/ru text identical to en, kk/ru still `TODO(owner)` while en is filled, and unreviewed kk groups.
