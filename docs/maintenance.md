# Maintenance pass

Stops slow rot (drift, duplication, growing files, stale state). Gates catch most of it on every `pnpm verify` (`check:arch`, `check:style`, `check:i18n`, `check:docs`, `check:dist`); this pass covers what gates cannot judge.

## When
- Before every release tag, and every ~10 sessions or once a week, whichever comes first.
- When the owner asks for "cleanup", "audit" or "maintenance".
- One pass = one session, no feature work mixed in. Commit as `chore(repo): maintenance pass` (split into atomic commits if large).

## Steps
1. `pnpm audit:entropy` and `pnpm verify`. Save nothing; act on the report.
2. Files over ~250 lines: split by responsibility now (limit 300 fails). Grandfathered entries in `scripts/check-arch.mjs` `OVER_LIMIT`: fix and delete the entry.
3. knip findings: delete unused files/exports/deps (re-add with the feature that needs them).
4. Duplication: grep for helpers with the same job (`rg "function (clamp|lerp|ease|format)"`, repeated CSS blocks in `.astro`). Keep one in `src/lib/` or `src/components/`, delete the rest.
5. Escape hatches (`style-ok`, `biome-ignore`, `@ts-expect-error`): each still needed and explained? Remove the rest.
6. Docs vs code: for each doc in the routing table, check 3 concrete claims (paths, commands, numbers) against the code. Fix the doc or the code; delete stale lines.
7. `docs/backlog.md`: tick done items, delete obsolete ones, merge duplicates, re-order by value. Every code `TODO(X-nn)` still has an open item.
8. `docs/decisions.md`: mark replaced rows `superseded by D-nn`.
9. `TODO(owner)` count: list the open facts for the owner in your summary.
10. Dependencies: `pnpm outdated` is informational. Upgrades are separate tasks with owner approval and an ADR row.
11. Rewrite `docs/state.md`.

## Rot patterns and the guard
| Pattern | Guard |
|---|---|
| doc/code drift | docs rules in `AGENTS.md`; step 6 |
| duplicated helpers | shared dirs only (`docs/architecture.md`); step 4 |
| growing files | `check:arch` 300-line limit |
| half-done features | `check:arch` unused effects; "no half-done work on main" (`AGENTS.md`) |
| stale state/backlog | `check:arch` warning; session-end checklist |
| block/effect coupling | `check:arch` import boundaries |
| ad-hoc global CSS | `global.css` scope rule (`docs/design.md`); `check:style` |
| dependency creep | `check:arch`: package needs a `docs/decisions.md` row |
| TODO pile-up | code TODOs need a backlog id (`check:arch`); `TODO(owner)` fails at release |
| workarounds | "no workarounds" rule (`AGENTS.md`); no `any`/`@ts-ignore` (`check:arch`) |
