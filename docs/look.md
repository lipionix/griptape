# Look

How an agent sees the running site. Not a test and not part of `pnpm verify`. Decision: D-43.

## When
- After a visual change, before commit (`AGENTS.md` Done).
- Do not write a Playwright script to take screenshots.
- A measurement that is not a screenshot (geometry, timing) may live in `scratch/` and must be deleted before commit.

## Run
1. `pnpm dev` on port 4321. `pnpm look` does not start a server (one Astro server per project, D-20). The PNG shows the dev server, including uncommitted work.
2. `pnpm look`
3. Read every PNG path it prints. Do not commit `scratch/`.

No flags means en, kk and ru at 1440 and 390 (`tier=full`), plus en at 1440 `tier=static`. `intro=0` is added unless the URL already has `intro`. Files: `scratch/look/<locale>-<width>-<tier>.png`.

## Narrow
| Command | Shots |
|---|---|
| `pnpm look -- --locale en --width 1440` | that locale and width, `tier=full` |
| `pnpm look -- --locale en --width 1440 --tier full,static` | those tiers only |
| `pnpm look -- /kk/#hero` | that path at 1440 |
| `pnpm look -- --full-page --locale en --width 390` | one viewport wide, the whole scroll height |

- `--locale` values come from `src/i18n/locales.ts`. Do not pass `--locale` with a path.
- `--tier` is `static`, `lite` or `full`. With a path, pass one tier, and only when the URL has no `tier`.
- `--width` is CSS px, at least 200. Default 1440 and 390; a path defaults to 1440. Height is 844 at <= 430, 1024 at <= 800, else 900.
- `--base URL` when dev is not on port 4321. The origin must already answer.
- `--out DIR` (default `scratch/look`). `--wait MS` after the field is ready (default 1600, static 400). `--help` prints the short form.

Passing `--locale`, `--width` or `--tier` drops the extra static shot. Ask for `static` explicitly.

## What the PNG is
- Headless system Chrome via `scripts/chrome.mjs`. `PW_CHANNEL` overrides the channel. The bundled Playwright browser is not installed.
- CSS pixels (`deviceScaleFactor` 1). Viewport only, unless `--full-page`. The done check wants the viewport.
- Waits for `html[data-field="on"]`, or `html[data-tier="static"]` when `tier=static`.
- The field's shape is real. fps, bloom and phosphor are not: this is software GL. Do not tune the governor from these PNGs (F-06).
- Reduced motion is `pnpm test:smoke`, not a look shot. `tier=static` is the still page.
- Console and page errors print on stderr. The PNG is still written. Exit code is 1 when any of those lines printed. SwiftShader noise is ignored.

## Do not
- Add a visual or snapshot test (`docs/testing.md`).
- Install `playwright-cli`, a browser MCP or a hosted screenshot API (D-43).
- Judge motion, sound or fps from a still.
