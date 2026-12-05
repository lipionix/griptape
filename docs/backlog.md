# Backlog

Priority order. IDs are stable; remove finished items (history lives in `git log` and `CHANGELOG.md`). Ladder: L0 must, L1 polish, L2 extras. Freeze 2026-12-06 12:00.

## L0: required content
- [ ] B-08 `kk` native review (needs owner to arrange; update `src/i18n/review.json`)

## L1: look, feel & audio
- [ ] F-06 measure fps on a real integrated GPU; tune governor thresholds
- [ ] M-06 tune 3D shelves at 390 px + lite tier; keyboard-only pass
- [ ] S-07 owner audition & mix pass on laptop, phone, and headphones via `?debug` `window.__sound`

## L2: polish
- [ ] P-03 lens effect on project images (WebGL in the shared field)
- [ ] P-04 Lighthouse pass (mobile >= 95)

## Tech debt (fix when touching)
- [ ] T-16 split 296–300-line files (`Viking.astro`, `screen.ts`, `Hud.astro`, `input.ts`, `cursor.ts`) before adding features to them
- [ ] T-17 audit image variants in `Figure.astro` / `MediaCards.astro` (currently 242 generated files in `dist/_astro/`)

## Release (needs owner)
- [ ] R-01 confirm host (`SITE_URL` / `BASE_PATH`), deploy, post-deploy checks (`docs/deploy.md`)
- [ ] R-02 acceptance checklist -> `docs/release.md`, compile `docs/ai-evidence.md`, tag `v1.0.0` (owner approval)
