# AGENTS.md

griptape: personal site of Alexander Chernov (KBTU TSIS #01, due 2026-12-06 23:59 Asia/Almaty). Astro 7 static, TypeScript 6, raw WebGL2 field + lazy three.js shelves, plain CSS with tokens. Locales `en` (source), `kk`, `ru`. Hosting undecided: output must run on any static host. Owner's instructions override this file.

## Start here (every session)
1. Read `docs/state.md`, `docs/backlog.md`, `git log --oneline -15`, `git status`.
2. Pick ONE task (owner's request, else top of backlog). Read only the docs its row below names.
3. Read the code you will touch before editing; code wins over docs (fix the doc if they disagree).

| Task | Read |
|---|---|
| What the brief demands, open owner questions, anti-jobs | `docs/brief.md`, `docs/requirements.md` |
| Owner taste (look, logo, rejected ideas) | `docs/owner.md` before any visual or content choice |
| Add/edit a content block | `docs/blocks.md`, `docs/content.md`, `docs/design.md` (run its checklist) |
| Add/change owner info, text, links | `docs/content.md`, `docs/i18n.md` |
| Photos / images | `docs/media.md` (`pnpm media:add`) |
| Any UI or visual work | `docs/design.md` first; run its checklist before commit |
| Films / albums / books 3D shelves | `docs/specs/media-3d.md`, then the block row above |
| Sound (retro/8-bit synth, 37 cues, engine; D-59) | `docs/specs/sound.md`, `docs/specs/sound-cues.md`, `docs/specs/sound-engine.md`, then `docs/effects.md` Sound |
| Field, shaders, effects, tiers | `docs/effects.md`, `docs/architecture.md` |
| How parts connect | `docs/architecture.md` |
| Tests, checks | `docs/testing.md` |
| Screenshots of the running site | `docs/look.md` |
| Commit, branch, version, release | `docs/git.md` |
| Deploy | `docs/deploy.md` |
| Why something is the way it is | `docs/decisions.md` |
| Third-party code, fonts, assets | `docs/credits.md` |
| Cleanup, audit, maintenance pass | `docs/maintenance.md` |
| Owner names a reference site (optional, never required) | `docs/references/README.md` |
| Any UI, layout, component, form, copy or interface audit | `.agents/skills/norm-interface/SKILL.md`, then the `references/` file its map names |

## Commands (Node >=22.23.4 = `.nvmrc` 22, pnpm)
```
pnpm dev            # http://localhost:4321
pnpm verify         # check, lint, check:i18n, check:docs, check:style, check:arch, check:media, build, check:dist  <- done gate
pnpm test:smoke     # 1 Playwright file, system Chrome, ~10 s
pnpm format         # biome: format + safe fixes
pnpm knip           # unused files/exports/deps; manual, not in verify
pnpm audit:entropy  # health report for docs/maintenance.md
pnpm new:block <id> [--list]   # scaffold a block (docs/blocks.md)
pnpm media:add <block> <file>  # clean + add a photo (docs/media.md)
pnpm look           # screenshots of the dev server into scratch/look (docs/look.md)
```
Debug URL params: `?tier=static|lite|full`, `?intro=0|1`, `?crt=0..1`, `?debug` (`window.__field()`). Dev facts (headless Chrome, ports, demo): `docs/testing.md` Notes.

## Tooling (optional, tool-agnostic)
- Biome is the only linter/formatter (`biome.json`); no ESLint/Prettier. Markdown is not formatted.
- Astro docs MCP `https://mcp.docs.astro.build/mcp`, off by default: opencode `opencode.jsonc` set `"disabled": false`; Claude Code reads `.mcp.json` (approve when asked); Cursor: copy `.mcp.json` to `.cursor/mcp.json`.
- `.opencode/commands/verify.md` = `/verify`. Tool configs hold no rules: rules live only in this file.

## Done means (every task)
- `pnpm verify` passes; smoke too when `docs/testing.md` says so.
- Visual change: `pnpm look`, then read the PNGs (`docs/look.md`).
- Docs updated in the same commit (see Docs rules).

## Session end (all must be true before you stop)
- [ ] `pnpm verify` green on the last commit; `git status` clean (or the owner was told why not).
- [ ] `docs/state.md` rewritten: done / in progress / issues / next.
- [ ] `docs/backlog.md` ticked; new work found is an item, not a memory.
- [ ] `docs/decisions.md` row for every decision; `CHANGELOG.md` `[Unreleased]` for user-visible changes.
- [ ] Docs you made stale are fixed. Summary lists open `TODO(owner)` facts.

## Keep it clean
- No workarounds: fix the root cause. If you cannot, stop, add a backlog item and mark the spot `TODO(<id>)`; never silence a gate, type or test.
- Leave each file you touch at least as clean as you found it; delete dead code in the same commit.
- Reuse before adding: search `src/lib/`, `src/components/`, `src/blocks/types.ts` first. Shared code goes only there.
- No half-done features on `main`: a feature lands wired, documented and verified, or stays on a branch.
- `global.css` holds reset, base, field, overlay and shared helpers only; everything else is scoped `<style>`.
- Every ~10 sessions or before a tag: run the maintenance pass (`docs/maintenance.md`).

## Architecture rules (break these and the site breaks)
- One rAF: `src/lib/ticker.ts`. No other rAF/setInterval loops.
- One WebGL canvas (`src/gl/screen.ts`). Blocks set a field `program` or a lazy `effect`; never a new canvas/context. Sole exception: the lazy three.js shelf canvas (D-34).
- `--cell` is fixed per session. The governor may lower fps/DPR/bloom only.
- Imports flow down only (diagram: `docs/architecture.md`). Client code never imports `src/i18n/*.json` (type imports only).
- Every effect has a static fallback; `?tier=static`, reduced motion and `FX: OFF` must give a complete, readable page; FX OFF also stops grain and page transitions.
- Text never sits on lit pixels: text containers carry `data-quiet` (big display type: `data-quiet="display"`).
- Storage allowlist: `localStorage.fx`, `localStorage.locale`, `localStorage.snd`, `sessionStorage.intro-seen` via `src/lib/prefs.ts` (intro: head script). Anything else needs owner approval.
- No forms, no analytics/cookies/third-party requests. Self-host everything.

## Conventions
- TS strict, ES modules, no `any`, 2 spaces, single quotes, no semicolons.
- `.astro` + CSS + plain TS. No UI framework. Only runtime dependency: `three` (lazy, D-34); any new package needs owner approval and a `docs/decisions.md` entry.
- No user-visible string in code: `t('block.key')`, including aria-label, alt, title, meta.
- Style in the block's scoped `<style>`, values only from `src/styles/tokens.css` (`calc(var(--spacing) * n)` for space). No utility classes, no inline `style=`, no raw hex/px (0/1/2 px only), no gradients outside `global.css` helpers. `pnpm check:style` enforces this.
- Square only (radius 0), no shadows. Palette mono + `--color-signal`. Handjet only >= 32 px. Details: `docs/design.md`.
- Single-key shortcuts only in the channel remote, off with FX OFF (D-31). Nothing flashes > 3 times/s except the channel-switch glitch (D-32, off with reduced motion / FX OFF).

## Testing (strict)
- Automated tests are exactly `pnpm verify` + `tests/smoke.spec.ts` (hard cap 6). Do NOT add tests or loosen `scripts/check-*.mjs` to pass. Rules, triggers, exceptions: `docs/testing.md`.

## Git, versions, releases
- One agent on `main`; commit locally after `pnpm verify`; stage by path, never `git add -A`. Format, scopes, branches, recovery, SemVer, changelog: `docs/git.md`.
- Never change the repo git identity. Ask before any `git push`, tag, PR or history rewrite.

## Docs rules (docs are for agents)
- Update the doc that owns a fact in the same commit as the code (same `feat`/`fix` commit, or a `docs(scope)` commit right after). Delete stale lines; never leave contradictions.
- One fact lives in one file; elsewhere link to it. This file only routes and states hard rules.
- Limits (enforced by `pnpm check:docs`): `AGENTS.md` <= 120 lines, each `docs/**/*.md` <= 100, `README.md` <= 60. Over the limit: cut or split by topic.
- Style: imperative bullets, no prose padding, no tutorials, paths in backticks, `##` headings agents can grep, examples only when shorter than words.
- Feature specs: `docs/specs/<feature>.md`, routed from the table above; delete or trim when built.
- New doc only for a new topic that no file owns and that needs > 10 lines; add it to the routing table. Otherwise extend the owner file.

## Content and locale rules
- Never invent personal facts (school, grades, dates, awards, projects, employers, quotes). Use `TODO(owner): ...` and list them in your summary. `RELEASE=1 pnpm check:dist` fails while any remain.
- Never publish private identifiers, address, phone or grades.
- `kk` is machine-drafted until a native speaker reviews it; never mark it reviewed. Name forms: `docs/i18n.md`.

## Safety
- Never commit secrets, tokens, FTP/hosting credentials or `.env` values. `.env.example` holds names only.
- Needs owner approval: push, tag, PR, deploy/upload, hosting/DNS/account changes, sending messages, deleting files you did not create, new dependencies or major upgrades, new tests.
- Borrowed code/assets need a permissive licence, recorded in `docs/credits.md` in the same commit. Do not copy from reference sites.
- Unsure about facts, translations of owner text, licences, taste or anything public/irreversible: stop and ask.
