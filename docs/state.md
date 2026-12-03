# State

Updated: 2026-12-03 (session: hero copy). Overwrite this file each session; keep it under 40 lines.

## Done
- Scaffold: Astro 7, TS 6, pnpm, plain CSS + `tokens.css` (D-21). i18n en/kk/ru with typed `t()`, `/` picker, trilingual 404, language links keep `#hash`.
- Hero block (name logo) plus filled copy (B-07): who he is, Almaty / KBTU, and `meta.description` written only from facts he allowed. kk is a machine draft, not reviewed. Channel frame + HUD (CH, language, SND, FX), block registry, `pnpm new:block`.
- Field: one WebGL2 canvas, ticker, tiers + `?tier=`, governor, quiet zones, name echo, context-loss fallback, phosphor persistence (W-03), VHS rewind on fast scroll (W-02).
- Motion: intro (F-01), reticle (F-02; magnetic pull; hover brackets follow the border box, 1 px outside, D-42), link print + h2 lock-in (F-03/F-04), arcmarumo channel-switch glitch with flashes/snow/blue frame (D-30, D-32), shelf caption glitch follows the card (link/button hit area), TV remote keys + OSD (W-01, D-31), CRT screen-off after 60 s idle only (W-04, D-41), arcmarumo timings site-wide (D-35).
- Sound: opt-in procedural WebAudio, SND toggle (W-05, D-33).
- Media: shelf component + three.js `media3d` (lazy, own canvas, dither post; W-07, D-34), VCR deck (W-06); dev-only demo `/demo/media/`.
- OG image + meta + JSON-LD with `SITE_URL` (P-01).
- Photo pipeline: `pnpm media:add`, `Figure` = `<Picture>` AVIF/WebP + treatments, `check:media` gate (`docs/media.md`, D-36).
- Handoff: `docs/brief.md` (traceability, open questions, anti-jobs), `docs/owner.md` (taste), `docs/requirements.md`. Cold read test (README + AGENTS only: done, next, how built, tools, rules) passes after fixing stale AGENTS rules (canvas, deps, shortcuts, flashes) and adding Status + Stack to README.
- F-08/D-39: footer notice uses sentence case and 14px secondary text; footer and channel labels use tight DOM backings; `Back to top` uses corner brackets.
- D-38/F-07 track prose line-break review: source-level NBSP for confirmed pairs, no automatic rewrite; see `docs/content.md`.
- Sound redesign accepted (D-37, option B, owner t41u): `docs/specs/sound.md`, `docs/specs/sound-engine.md`. Implementation is S-04..S-07 (not started).
- Gates: `pnpm verify` (check:dist: first-screen JS 15.7 kB gz / 40, lazy 3D 130.8 kB gz / 180) + 5-test smoke.
- `pnpm look`: headless screenshots of the dev server into `scratch/look/` (D-43, `docs/look.md`). Agents do not write their own Playwright screenshot scripts.

## In progress
- Nothing.

## Known issues
- fps only measured with software GL in headless Chrome.
- Content blocks B-01..B-06 (education, learning, life, projects, future, contact) and shelves M-03..M-05 still wait for owner facts/lists. They are not done.
- kk machine-drafted; `SITE_URL` unset (hosting undecided).

## Next
0. Other content blocks (B-01..B-06), once the owner supplies facts: `pnpm new:block`, one block per commit (`docs/blocks.md`). Education, learning, life, projects, future and contact are not done.
1. S-04 CC0 sources + `pnpm audio:build`, then S-05 engine, S-06 events, S-07 mix (`docs/specs/sound.md`).
2. M-03..M-06 shelves with real lists; tune 390 px + lite tier.
3. Release: acceptance run, `docs/release.md`, `docs/ai-evidence.md`, tag `v1.0.0` (owner go).
