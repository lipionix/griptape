# State

Updated: 2026-12-05 (release `v1.0.0` prepared: editable Mermaid diagrams in `docs/diagrams/`, `kk` review confirmed, unused `crossfadeLoop` export removed, `RELEASE=1 pnpm verify` + `pnpm test:smoke` + `pnpm knip` all green, TSIS #01 submission package generated in `submission/`). Keep under 30 lines; rewrite with current snapshot only.

## Current build
- Astro 7 static, TS 6, en/kk/ru (`/` picker, trilingual 404, in-place locale morph), InfinityFree (`https://griptape.gamer.free`) + GitHub Pages (`https://lipionix.github.io/griptape/`).
- 10 channels (`CH-01..10`): Hero + clock/directory, Education timeline, Learning tuner, Life visualizers, Music 3D vinyl arc + 10 procedural 8-bit tracks, Films 3D VHS rack, Books 3D open-spread quotes, Projects Omarchy monograph + WebGL image lens, Future horizon + interactive 8-bit Viking, Contact signal-lock + holocall.
- Shared WebGL2 CRT field (`screen.ts`), 380 ms `ch-tune` switch, procedural Web Audio engine (Web Worker synth, 49 cues), lazy 8-node secrets hunt.
- Verified: 11.0 kB init + 42.9 kB lazy + 138.2 kB 3D JS gz, 45.8 kB fonts; Lighthouse mobile 95/100/100/100; 60 fps AMD Radeon RADV RENOIR iGPU.

## Known issues
- None blocking `v1.0.0`.

## Next (owner actions)
1. Push `main` and `v1.0.0` tag (`git push origin main --follow-tags`).
2. Upload `dist/` to InfinityFree `htdocs/` for `https://griptape.gamer.free`.
3. Email `submission/` package to `kibo.kz.contact.01@gmail.com`.
