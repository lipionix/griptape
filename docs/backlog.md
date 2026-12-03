# Backlog

Priority order. IDs are stable; tick `[x]` and move to Done when finished. Ladder: L0 must (content + structure), L1 field polish, L2 extras. Freeze 2026-12-06 12:00.

## L0: required content (blocks need owner facts)
- [ ] B-01 `education` block: KBTU, major, previous school (needs owner)
- [ ] B-02 `learning` block: subjects / learning portfolio (needs owner)
- [ ] B-03 `life` block: hobbies, achievements, extracurricular (needs owner)
- [ ] B-04 `projects` block: projects with safe links (needs owner)
- [ ] B-05 `future` block: study and career plans (needs owner)
- [ ] B-06 `contact` block: mailto + professional links + privacy statement (storage allowlist, no tracking) (needs owner email)
- [ ] B-07 hero copy: replace `TODO(owner)` lead/meta + `meta.description` (needs owner)
- [ ] B-08 kk native review (needs owner to arrange)

## L1: look and feel
- [ ] F-01 intro: CRT power-on + name etch once per session (`sessionStorage.intro-seen`), power-on = scanline expand + cell dither fade-in <= 1.2 s, name etched from the mask then locked into the h1; skip on key/click/hash; none in static tier, reduced motion or FX off; no luminance swing > 3x/s
- [ ] F-02 cursor reticle: cell-quantised spring, target brackets, native cursor until mounted; touch = tap stamps (already stamps)
- [ ] F-03 hover: stepped underline print on links; Handjet `wght` lock-in on h2 enter
- [ ] F-04 channel header type-in on enter (scroll-driven, `@supports` fallback)
- [ ] F-05 per-block field programs tuned once all blocks exist
- [ ] F-06 measure fps on a real integrated GPU; tune governor thresholds

## L1: media shelves (`docs/specs/media-3d.md`)
- [ ] M-01 shared `MediaItem` type + DOM list/panel pattern + CSS static cards (works with no WebGL)
- [ ] M-02 `media3d` renderer in the field canvas: geometry, label atlas, springs, `ScreenApi.setScene` (<= 15 kB gz)
- [ ] M-03 `films` block: VHS cassettes (needs owner list)
- [ ] M-04 `albums` block: vinyl sleeve + disc (needs owner list)
- [ ] M-05 `books` block: books that open (needs owner list)
- [ ] M-06 tune at 390 px + lite tier; keyboard-only pass

## L2: polish
- [ ] P-01 OG image (1200x630, one shared) + JSON-LD `Person` (name, links only)
- [ ] P-02 `sitemap.xml` (needs `SITE_URL`)
- [ ] P-03 lens effect on project images (WebGL in the shared field)
- [ ] P-04 Lighthouse pass (mobile >= 95)

## Tech debt (fix when touching the file)
- [x] T-01 split `src/gl/screen.ts` (367 lines) below 300: measuring (quiet/mask) and governor into their own modules; then drop its `OVER_LIMIT` entry in `scripts/check-arch.mjs`

## Release (needs owner)
- [ ] R-01 choose host, set `SITE_URL`, deploy, post-deploy checks (`docs/deploy.md`)
- [ ] R-02 acceptance checklist + `docs/release.md`, tag `v1.0.0` (approval)

## Done
- [x] S-00 repo, toolchain, i18n x3, tokens, Channel/HUD, block registry, hero, field core, FX toggle, gates, docs (v0.1.0 candidate)
