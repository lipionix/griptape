# Testing

Purpose: catch heavy breakage cheaply. Not coverage. Agents must not grow this.

## The gate
| Command | Checks |
|---|---|
| `pnpm check` | `astro check`: types, `.astro` diagnostics, i18n key types |
| `pnpm lint` | `biome check .`: format + recommended lint (`.astro`: format only) |
| `pnpm check:i18n` | key parity, no empty values, no arrays, literal keys exist; warns (errors with `RELEASE=1`): kk/ru identical to en or still TODO while en is filled (JSON and `data.ts`), kk groups not in `src/i18n/review.json` |
| `pnpm check:docs` | doc line limits (`AGENTS.md` 120, `docs/**/*.md` 100, `README.md` 60) |
| `pnpm check:style` | design law: raw hex/rgb, named colours, gradients, raw px (only 0/1/2 px, `@media` exempt), inline `style=`, `<img>` (use `Figure`), literal URLs and list data in `.astro`, radius, shadows, `transition: all`, fonts, literal visible text in `.astro` |
| `pnpm check:arch` | files <= 300 lines, import boundaries, known `src/` folders, every effect used, code TODOs carry an open backlog id, no `any`/`@ts-ignore`, every package has a `docs/decisions.md` row; warns when `docs/state.md` is > 10 src commits old |
| `pnpm check:media` | photos only in `src/assets/` (public: og/favicon), kebab-case, <= 1.5 MB, <= 2400 px, no EXIF/XMP/IPTC (`docs/media.md`) |
| `pnpm build` | static build |
| `pnpm check:dist` | 3 locale pages, `lang`, utf-8, one h1, registry form (one import + one entry per block, snake_case id = folder), every block renders with a heading, links/anchors resolve, img alt + width/height, external `<a>` has `rel="noopener"`, 404, no third-party requests (outbound links are fine), JS <= 40 kB gz, fonts <= 120 kB; `TODO(owner)` warns (fails with `RELEASE=1`) |
| `pnpm verify` | all of the above, fail fast: the done gate |
| `pnpm test:smoke` | `tests/smoke.spec.ts`, 5 tests on system Chrome: each locale renders with the field (`?tier=full`), no console/page errors, no overflow at 390 px; language link keeps `#hash`; static tier + reduced motion work |

## When
- Every change: `pnpm verify` is the done gate.
- Smoke: when touching `src/lib`, `src/gl`, `src/client`, `src/layouts`, `src/effects`, fonts, i18n loading, `astro.config.ts`; before any tag.
- Run once after the fix. Never loop the suite.

## Forbidden without owner approval
New test files, unit/snapshot/visual/per-block/per-effect tests, WebGL mocks, coverage thresholds, test frameworks or deps, extra cases in `smoke.spec.ts` (hard cap 6), loosening `scripts/check-*.mjs`. Do not write a Playwright script to screenshot the site: use `pnpm look`. A one-off measurement may still live in `scratch/` (git-ignored) and must be deleted before commit.

## Notes
- Smoke builds, then serves `dist/` on port 4329 via `scripts/serve-dist.mjs` (no clash with a running `astro preview`).
- `PW_CHANNEL` overrides the browser channel. Headless Chrome uses SwiftShader: GPU-stall console warnings are not errors; fps there is not representative.
- `pnpm look` (needs `pnpm dev`): en/kk/ru at 1440 and 390, plus en at `?tier=static`. PNGs land in `scratch/look/`. Adds `intro=0`. Headless system Chrome via `scripts/chrome.mjs` (SwiftShader; fps is not representative). Narrow with `--locale`, `--width`, `--tier`, one path (`pnpm look -- /kk/#hero`), `--full-page`, `--base`. Read the PNGs; do not commit them.
- Shelf demo: `DEMO=1 pnpm build` then `pnpm preview` (4321) -> `/demo/media/`. A plain `pnpm verify` rebuilds `dist/` without the demo.
- `style-ok` on a line silences `check:style` for that line; justify it in the same line.

## Release acceptance (brief evidence, run once per release candidate)
Manual checklist, results in `docs/release.md` at v1.0.0: navigation, 3-language switching, responsive 390/768/1440, links, contact mailto (no forms: validation N/A), keyboard + focus + contrast, reduced motion + FX off, Chrome/Firefox/Safari, 404 + no WebGL + no JS, deployed HTTPS + Kazakh letters, privacy (no private data, storage allowlist), security (no secrets, no third-party requests, source tagged), one test by another person, Lighthouse.
