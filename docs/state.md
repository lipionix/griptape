# State

Updated: 2026-12-05 (finished autonomous backlog: T-16 file splits, M-06 390px/lite/keyboard shelves, P-03 WebGL project image lens, F-06 real AMD iGPU 60 fps + governor hardening, P-04 Lighthouse mobile 95/100/100/100). Keep under 30 lines; rewrite with current snapshot only.

## Current build
- Astro 7 static, TS 6, en/kk/ru (`/` picker, trilingual 404, in-place locale morph), GitHub Pages subpath deploy (`.github/workflows/deploy.yml`).
- 10 channels (`CH-01..10`): Hero + clock/directory, Education timeline, Learning tuner, Life visualizers, Music 3D vinyl arc + 10 procedural 8-bit tracks, Films 3D VHS rack (localized stickers), Books 3D open-spread quotes (keyboard + click page flips), Projects Omarchy monograph + WebGL image lens, Future horizon + interactive 8-bit Viking, Contact signal-lock + holocall.
- Shared WebGL2 CRT field (`screen.ts`), 380 ms `ch-tune` channel switch, boot raster reveal, cursor reticle + Kiroshi scan clues, procedural Web Audio engine (49 cues + ambient + vinyl), lazy 8-node secrets hunt (`CH-00` Service, `tty1`, CRT Pong, Breach Protocol).
- Measured 60 fps locked at 1080p on real AMD Radeon (RADV RENOIR) iGPU across hero, 3D shelves, and lens; Lighthouse mobile 95 Perf / 100 A11y / 100 BP / 100 SEO.

## Known issues
- `kk` is machine-drafted (needs native review); `SITE_URL` unset.

## Next (owner actions)
1. B-08 `kk` native review (`src/i18n/review.json`).
2. S-07 owner audio audition & mix pass on laptop/phone/headphones via `?debug` `window.__sound`.
3. R-01 confirm host (`SITE_URL` / `BASE_PATH`), deploy, post-deploy checks (`docs/deploy.md`).
4. R-02 acceptance checklist -> `docs/release.md`, compile `docs/ai-evidence.md`, tag `v1.0.0`.
