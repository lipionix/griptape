# AGENTS.md

griptape: personal site of Alexander Chernov (KBTU TSIS #01, due 2026-12-06 23:59 Asia/Almaty). Astro 7 static, TypeScript 6, Tailwind 4, raw WebGL2. Locales `en` (source), `kk`, `ru`. Hosting undecided: output must run on any static host. Owner's instructions override this file.

## Start here (every session)
1. Read `docs/state.md`, `docs/backlog.md`, `git log --oneline -15`, `git status`.
2. Pick ONE task (owner's request, else top of backlog). Read only the docs its row below names.
3. Read the code you will touch before editing; code wins over docs (fix the doc if they disagree).

| Task | Read |
|---|---|
| Add/edit a content block | `docs/blocks.md`, `docs/i18n.md` |
| Text or translation only | `docs/i18n.md` |
| Any UI, visual or copy work | `docs/design.md` first; run its checklist before commit |
| Field, shaders, effects, tiers | `docs/effects.md`, `docs/architecture.md` |
| How parts connect | `docs/architecture.md` |
| Tests, checks | `docs/testing.md` |
| Commit, branch, version, release | `docs/git.md` |
| Deploy | `docs/deploy.md` |
| Why something is the way it is | `docs/decisions.md` |
| Third-party code, fonts, assets | `docs/credits.md` |

## Commands (Node >=22.23.4, pnpm)
```
pnpm dev            # http://localhost:4321
pnpm verify         # check, lint, check:i18n, check:docs, check:style, build, check:dist  <- done gate
pnpm test:smoke     # 1 Playwright file, system Chrome, ~10 s
pnpm format         # biome: format + safe fixes (incl. Tailwind class order)
pnpm knip           # unused files/exports/deps; manual, not in verify
```
Debug URL params: `?tier=static|lite|full`, `?crt=0..1`, `?debug` (`window.__field()`).

## Tooling (optional, tool-agnostic)
- Biome is the only linter/formatter (`biome.json`); no ESLint/Prettier. Markdown is not formatted.
- Astro docs MCP `https://mcp.docs.astro.build/mcp`, off by default: opencode `opencode.jsonc` set `"disabled": false`; Claude Code reads `.mcp.json` (approve when asked); Cursor: copy `.mcp.json` to `.cursor/mcp.json`.
- `.opencode/commands/verify.md` = `/verify`. Tool configs hold no rules: rules live only in this file.

## Done means
- `pnpm verify` passes. `pnpm test:smoke` also passes if you touched `src/lib`, `src/gl`, `src/client`, `src/layouts`, `src/effects`, fonts, i18n loading or `astro.config.ts`.
- Visual change: looked at en/kk/ru at 1440 and 390 px, and once with `?tier=static`.
- Docs updated in the same commit (see Docs rules). `docs/state.md` updated at session end.

## Architecture rules (break these and the site breaks)
- One rAF: `src/lib/ticker.ts`. No other rAF/setInterval loops.
- One WebGL canvas (`src/gl/screen.ts`). Blocks set a field `program` or a lazy `effect`; never a new canvas/context.
- `--cell` is fixed per session. The governor may lower fps/DPR/bloom only.
- Imports flow `pages -> components/blocks -> effects/gl -> lib`. Never upward. Client code never imports `src/i18n/*.json` (type imports only).
- Every effect has a static fallback; `?tier=static`, reduced motion and `FX: OFF` must give a complete, readable page.
- Text never sits on lit pixels: text containers carry `data-quiet` (big display type: `data-quiet="display"`).
- Storage allowlist: `localStorage.fx`, `localStorage.locale`, `sessionStorage.intro-seen` (`src/lib/prefs.ts`). Anything else needs owner approval.
- No forms, no analytics/cookies/third-party requests. Self-host everything.

## Conventions
- TS strict, ES modules, no `any`, 2 spaces, single quotes, no semicolons.
- `.astro` + CSS + plain TS. No UI framework. Zero runtime dependencies; any new package needs owner approval and a `docs/decisions.md` entry.
- No user-visible string in code: `t('block.key')`, including aria-label, alt, title, meta.
- Colours, sizes, z, motion only from `src/styles/tokens.css`. No hard-coded hex/px in components except 1-2 px hairlines; no Tailwind arbitrary values.
- Square only (radius 0), no shadows, no gradients except the field and overlays. Palette mono + `--color-signal`. Handjet only >= 32 px.
- No single-character keyboard shortcuts. Nothing flashes > 3 times/s.

## Testing (strict)
- Automated tests are exactly `pnpm verify` + `tests/smoke.spec.ts` (5 tests, hard cap 6).
- Do NOT add tests: no new test files, unit/snapshot/visual/per-block tests, WebGL mocks, coverage gates, test frameworks or test deps. Do not extend the smoke file or loosen `scripts/check-*.mjs` to pass. Exceptions need owner approval + a `docs/testing.md` edit.
- Run each check once after the fix, not in loops. Throwaway scripts go in git-ignored `scratch/`.

## Git, versions, releases
- Default: one agent works on `main`. Commit only after `pnpm verify` (and smoke when `AGENTS.md` requires it). Stage by path; never `git add -A`.
- Open a branch (`feat|fix|docs|chore/<slug>`) only for a throwaway or risky attempt that would break `main`, or when a second agent starts. Then each agent gets its own worktree and branch, files must not overlap, land with a fast-forward or a squash, and delete the branch. See `docs/git.md`.
- Conventional Commits: `type(scope): summary` — lowercase, imperative, no period, ≤72 chars. Types: `feat` `fix` `docs` `refactor` `perf` `test` `build` `ci` `chore` `style` `revert`. Scopes: block id, or `i18n` `fx` `ui` `gl` `content` `docs` `test` `ci` `build` `deploy`. Body is why, and only if the subject is not enough. Breaking: `!` and/or `BREAKING CHANGE:` footer.
- Recover: uncommitted → `git restore`; unpushed commit → `git reset` (`--hard` only with owner approval); pushed → `git revert`. Never force-push or rewrite published `main`. Checkpoints are not a substitute for git.
- SemVer tags `v0.y.z` until the submission tag `v1.0.0`. Append user-visible notes under `CHANGELOG.md` `[Unreleased]`. Propose a `chore(release):` commit and annotated tag; do not create or push them without approval. See `docs/git.md`.
- Commit locally after verify. Ask before any `git push`, tag, PR, or history rewrite.

## Docs rules (docs are for agents)
- Update the doc that owns a fact in the same commit as the code (same `feat`/`fix` commit, or a `docs(scope)` commit right after). Delete stale lines; never leave contradictions.
- One fact lives in one file; elsewhere link to it. This file only routes and states hard rules.
- Limits (enforced by `pnpm check:docs`): `AGENTS.md` <= 120 lines, each `docs/*.md` <= 100, `README.md` <= 60. Over the limit: cut or split by topic.
- Style: imperative bullets, no prose padding, no tutorials, paths in backticks, `##` headings agents can grep, examples only when shorter than words.
- New doc only for a new topic that no file owns and that needs > 10 lines; add it to the routing table. Otherwise extend the owner file.
- Session end: update `docs/state.md` (done / in progress / issues / next), tick `docs/backlog.md`, add a `docs/decisions.md` row for any decision. Commit with the work.

## Content and locale rules
- Never invent personal facts (school, grades, dates, awards, projects, employers, quotes). Use `TODO(owner): ...` and list them in your summary. `RELEASE=1 pnpm check:dist` fails while any remain.
- Never publish private identifiers, address, phone or grades.
- `kk` is machine-drafted until a native speaker reviews it; never mark it reviewed. Name: "Alexander Chernov" / "Александр Чернов" (kk uses the Russian form).

## Safety
- Never commit secrets, tokens, FTP/hosting credentials or `.env` values. `.env.example` holds names only.
- Needs owner approval: push, tag, PR, deploy/upload, hosting/DNS/account changes, sending messages, deleting files you did not create, new dependencies or major upgrades, new tests.
- Borrowed code/assets need a permissive licence, recorded in `docs/credits.md` in the same commit. Do not copy from reference sites.
- Unsure about facts, translations of owner text, licences, taste or anything public/irreversible: stop and ask.
