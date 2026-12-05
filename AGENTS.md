# AGENTS.md

griptape: personal site of Alexander Chernov (KBTU TSIS #01, due 2026-12-06 23:59 Asia/Almaty). Astro 7 static, TypeScript 6, raw WebGL2 field + lazy three.js shelves, plain CSS with tokens. Locales `en` (source), `kk`, `ru`. Output must run on any static host (incl. subpath `BASE_PATH`). Owner's instructions override this file.

## Start here
- If the owner gave a specific task: go straight to the code using the Feature Map below. Read only the docs needed for that area.
- If no task is given: read `docs/state.md` and `docs/backlog.md`, then pick the top item.
- Code wins over docs (fix the doc if they disagree).

## Feature Map (fast lookup)
| Area | Paths |
|---|---|
| Channels `CH-01..10` (`src/blocks/index.ts`) | `hero`, `education`, `learning`, `life`, `albums`, `films`, `books`, `projects`, `future`, `contact` (each: `block.ts`, `Block.astro`, optional `data.ts`) |
| Shell, HUD, rail | `src/layouts/Base.astro`, `src/components/Channel.astro`, `Hud.astro`, `ChannelRail.astro` |
| Styles & tokens | `src/styles/tokens.css`, `global.css`, `fx.css` |
| WebGL2 field & CRT | `src/gl/screen.ts`, `sim.ts`, `display.ts`, `tape.ts`, `measure.ts`, `shaders.ts` |
| Client runtime | `src/client/boot.ts`, `nav.ts`, `remote.ts`, `lang.ts`, `cursor.ts`, `clickfx.ts`, `etch.ts`, `readout.ts`, `eggs.ts`, `breach.ts`, `kiroshi.ts`, `shelf.ts` |
| Sound (procedural 8-bit/CRT + vinyl) | `src/client/sound/` (`index.ts`, `engine.ts`, `synth.ts`, `cues.ts`, `recipes.ts`, `tracks.ts`, `vinyl.ts`, `vinyl-render.ts`, `ambient.ts`, `events.ts`) |
| 3D shelves (`CH-05/06/07`) | `src/effects/media3d/` (`index.ts`, `scene.ts`, `models.ts`, `textures.ts`, `bookpages.ts`, `post.ts`, `input.ts`, `canvas.ts`), `src/components/MediaShelf.astro` |
| Viking (`CH-09`) | `src/blocks/future/Viking.astro`, `src/effects/viking/` (`index.ts`, `motion.ts`, `explode.ts`) |
| Shared runtime & i18n | `src/lib/` (`ticker.ts`, `tier.ts`, `prefs.ts`, `program.ts`, `tokens.ts`, `pointer.ts`), `src/i18n/` (`en/kk/ru.json`, `locales.ts`, `index.ts`, `review.json`) |

## Docs (read only when relevant)
| Need | Read |
|---|---|
| Assignment deliverables (D1–D9) & requirements | `docs/brief.md`, `docs/requirements.md` |
| UI / visual / tokens / checklist | `docs/design.md`, `docs/owner.md` |
| Field shaders, tiers, sound overview | `docs/effects.md`, `docs/architecture.md` |
| Content, i18n, photos | `docs/content.md`, `docs/i18n.md`, `docs/media.md` |
| Tests, screenshots, deploy, git, licences | `docs/testing.md`, `docs/look.md`, `docs/deploy.md`, `docs/git.md`, `docs/credits.md` |
| Past decisions (ADRs) | `docs/decisions.md` |

## Commands (Node >=22.23.4, pnpm)
```
pnpm dev                       # http://localhost:4321
pnpm verify                    # check, lint, check:i18n/docs/style/arch/media, silent build, check:dist
pnpm test:smoke                # 1 Playwright file (system Chrome, ~10 s)
pnpm format                    # biome format + safe fixes
pnpm look                      # screenshots into scratch/look (docs/look.md)
pnpm media:add <block> <file>  # strip EXIF + add photo (docs/media.md)
pnpm knip | pnpm audit:entropy # manual health checks (not in verify)
```
Debug params: `?tier=static|lite|full`, `?intro=0|1`, `?crt=0..1`, `?debug` (`window.__field()`, `window.__sound`).

## Hard Rules (architecture & code)
- **One rAF**: `src/lib/ticker.ts`. No other rAF/setInterval loops.
- **One WebGL canvas**: `src/gl/screen.ts`. Sole exception: lazy three.js shelf canvas (D-34).
- **Downward imports only** (`docs/architecture.md`, enforced by `check:arch`). Client code never imports `src/i18n/*.json` (type imports only). Files `<= 300` lines.
- **Static fallback**: `?tier=static`, reduced motion and `FX: OFF` must stay complete and readable. Text containers carry `data-quiet` (`data-quiet="display"` for display type).
- **Storage allowlist**: `localStorage.fx`, `localStorage.locale`, `localStorage.snd` via `src/lib/prefs.ts`. No forms, analytics, cookies, or third-party requests.
- **Style**: TS strict, no `any`, 2 spaces, single quotes, no semicolons. Scoped `<style>` with tokens from `tokens.css` only; no inline `style=`, no raw hex/px (0/1/2 px only), radius 0, no shadows, Handjet `>= 32 px`. No user-visible string in code (`t('block.key')`).
- **Testing**: Only `pnpm verify` + `tests/smoke.spec.ts` (hard cap 6). Never add test files or loosen `scripts/check-*.mjs` without owner approval.
- **Content & Safety**: Never invent personal facts (`TODO(owner): ...`). Never publish private IDs/address/phone/grades. `kk` stays unreviewed until a native speaker checks it. Ask before `git push`, tag, PR, deploy, new deps, or deleting files you did not create.

## Done & Session End
- **Every task**: `pnpm verify` green (and `pnpm test:smoke` when touching `lib`/`gl`/`client`/`layouts`/`effects`/`astro.config.ts`). For visual changes: `pnpm look` and inspect PNGs. Commit locally by path (never `git add -A`).
- **Small fix / tweak**: code + `pnpm verify` + commit is enough (skip doc ceremony unless a doc became stale).
- **Feature / decision**: also update `docs/state.md` (< 30 lines), `docs/backlog.md`, `docs/decisions.md` (if ADR), and `CHANGELOG.md` (`[Unreleased]`).
- Doc line limits (`check:docs`): `AGENTS.md <= 120`, `docs/**/*.md <= 100`, `README.md <= 60`.
