# State

Updated: 2026-12-03 (session: T-01, F-01..F-04, M-01/M-02, P-01). Overwrite this file each session; keep it under 40 lines.

## Done
- Repo scaffold: Astro, TypeScript, pnpm (pins: `package.json`), plain CSS + `tokens.css` (no Tailwind, D-21).
- i18n en/kk/ru with typed `t()`, `/` picker, trilingual 404, language links keep `#hash`.
- Design tokens, Channel frame + HUD, block registry, `hero` block (name logo, `TODO(owner)` copy).
- Field core: one WebGL2 canvas, one ticker, tiers + `?tier=`, FX toggle (persisted), visibility pause, quiet zones, name echo mask, governor, context-loss fallback.
- Intro (F-01): once per session, skippable, `?intro=1` replays. Cursor reticle (F-02). Link print + h2 lock-in + title type-in (F-03/F-04, CSS only).
- Media shelf base + `media3d` on three.js, lazy (M-01/M-02, W-07, D-34), dev-only demo `/demo/media/` (`pnpm dev` or `DEMO=1 pnpm build`).
- VCR glitch channel switch + field tear + shelf hover glitch; media3d look raised (D-30, `docs/references/arcmarumo.md`).
- OG image + og/twitter meta + JSON-LD name (P-01); regenerate with `pnpm build && pnpm og`.
- Effect lifecycle + lazy loader + example `scramble` effect (HUD only).
- Gates: `pnpm verify` (incl. design-law and registry checks) and 5-test smoke. `pnpm knip` clean.
- Content model ready (`docs/content.md`): JSON for UI words, typed `data.ts` + `L10n` for lists, `ExtLink`, `Figure` (astro:assets), `pnpm new:block <id> [--list]`, kk review in `src/i18n/review.json`. Cold-agent simulation (education, projects with images, bio) passes verify.
- Guardrails: `check:arch` in verify, `pnpm audit:entropy`, session-end checklist, `docs/maintenance.md`.
- Specs: `docs/specs/media-3d.md` (films/albums/books shelves). Optional references in `docs/references/`.
- Tooling: Biome, knip, optional Astro docs MCP, opencode `/verify`. Remote `origin` set (not pushed).

## In progress
- Nothing.

## Known issues
- fps only measured with software GL in headless Chrome (not representative).
- Content blocks B-01..B-06 not started: waiting for owner facts.
- kk strings machine-drafted (`check:i18n` lists unreviewed groups).
- `SITE_URL` unset (hosting undecided): no canonical/hreflang in builds.

## Next
1. B-07 + B-01..B-06 as soon as owner content arrives: `pnpm new:block`, one block per commit.
2. M-03..M-05 once owner lists arrive; F-05/F-06 tuning.
3. Propose tag `v0.1.0` (owner approval).
