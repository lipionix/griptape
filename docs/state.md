# State

Updated: 2026-12-05 (reworked 8-node themed secrets hunt: CH-00 Service hub, tty1 terminal, CRT Pong, Kiroshi clues, Viking crown/low-G, real CH-08 capture). Keep under 30 lines; rewrite with current snapshot only.

## Current build
- Astro 7 static, TS 6, en/kk/ru (`/` picker, trilingual 404, in-place locale morph), GitHub Pages subpath deploy (`.github/workflows/deploy.yml`).
- 10 channels (`CH-01..10`): Hero + clock/directory, Education timeline, Learning tuner, Life visualizers, Music 3D vinyl arc + 10 procedural 8-bit tracks, Films 3D VHS rack (localized stickers), Books 3D open-spread quotes, Projects Omarchy monograph, Future horizon + interactive 8-bit Viking (drag/throw/explode), Contact signal-lock + holocall.
- Shared WebGL2 CRT field (`screen.ts`), 380 ms `ch-tune` channel switch, boot raster reveal, cursor reticle + Kiroshi scan clues, procedural Web Audio engine (49 cues + ambient + vinyl), lazy 8-node secrets hunt (`CH-00` Service, `tty1`, CRT Pong, Breach Protocol).

## Known issues
- fps only measured with software GL in headless Chrome.
- `kk` is machine-drafted (needs native review); `SITE_URL` unset.
- 2 files sit near the 300-line `check:arch` ceiling: `input.ts` (296), `cursor.ts` (296).

## Next
1. B-08 `kk` native review (owner to arrange).
2. F-06 measure fps on real integrated GPU; tune governor.
3. M-06 tune shelves at 390 px + lite tier; keyboard-only pass.
4. S-07 owner audition & mix pass; P-03/P-04 polish; release `v1.0.0` with owner approval.
