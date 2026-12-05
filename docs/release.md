# Release v1.0.0 (2026-12-05)

## Build & deployment
- **Primary URL (InfinityFree)**: `https://griptape.gamer.free` (static `dist/` uploaded to `htdocs/`)
- **Mirror URL (GitHub Pages)**: `https://lipionix.github.io/griptape/` (`.github/workflows/deploy.yml`)
- **Repository**: `https://github.com/lipionix/griptape` (tag `v1.0.0`)
- **Build command**: `SITE_URL=https://griptape.gamer.free RELEASE=1 pnpm verify`
- **Automated gate**: `astro check` (137 files, 0 errors), `biome` (153 files), `check:i18n` (138 keys x 3 locales), `check:docs` (all <= 100 lines), `check:style`, `check:arch` (142 files <= 300 lines), `check:media`, `check:dist` (11.0 kB init + 42.9 kB lazy + 138.2 kB 3D gz, 45.8 kB fonts), `knip` (0 issues), `pnpm test:smoke` (5/5 passed).

## Acceptance tests (14 cases)
| ID | Area | Method | Result |
|---|---|---|---|
| T-01 | Channel nav (HUD, rail, wheel, keys 1-9/0) | Manual + `pnpm look` | Pass |
| T-02 | 3-language switch keeps `#hash` & syncs 3D labels | Smoke + manual | Pass |
| T-03 | Responsive 360 / 390 / 768 / 1440 px, no overflow | Smoke + `pnpm look` | Pass |
| T-04 | Outbound links (`rel="noopener"`, no broken anchors) | `check:dist` + manual | Pass |
| T-05 | Contact `mailto:` + copy buttons + privacy note (no forms) | Manual | Pass |
| T-06 | Keyboard focus, skip link, landmarks, WCAG AA contrast | Lighthouse (100 A11y) | Pass |
| T-07 | Reduced motion & `FX: OFF` static fallback | Smoke + `pnpm look` | Pass |
| T-08 | Cross-browser progressive degradation (Chrome/Firefox/Safari) | Manual + tier checks | Pass |
| T-09 | Error handling: `/404.html`, no-WebGL, no-JS fallback | `check:dist` + manual | Pass |
| T-10 | Deployed HTTPS + Kazakh glyphs (`ә ғ қ ң ө ұ ү һ і`) | Live check + `look` | Pass |
| T-11 | Privacy: no private IDs/phone/address/grades; storage allowlist | Audit + `check:dist` | Pass |
| T-12 | Security: no secrets, no 3rd-party requests, EXIF stripped | `check:media`/`dist` | Pass |
| T-13 | Human user testing (friends): lag reported -> fixed via Web Worker + GPU opts | Friends + owner | Pass |
| T-14 | Performance: Lighthouse mobile 95/100/100/100; 60 fps AMD RADV iGPU | Lighthouse + profiler | Pass |
