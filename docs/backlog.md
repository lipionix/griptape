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
- [ ] F-05 per-block field programs tuned once all blocks exist
- [ ] F-06 measure fps on a real integrated GPU; tune governor thresholds

## L1: media shelves (`docs/specs/media-3d.md`)
- [ ] M-03 `films` block: VHS cassettes (needs owner list)
- [ ] M-04 `albums` block: vinyl sleeve + disc (needs owner list)
- [ ] M-05 `books` block: books that open (needs owner list)
- [ ] M-06 tune at 390 px + lite tier; keyboard-only pass

## L1: wow effects (owner t25u)
- [x] W-07 three.js shelves + post dither (D-34, replaces D-24/D-28)

## L1: sound redesign (owner t39u/t40u; `docs/specs/sound.md`, `docs/specs/sound-engine.md`, D-37 proposed)
- [x] S-01 research: style, sourcing, engines, platform facts
- [x] S-02 specs + Proposed ADR D-37 (owner picks option A/B/C and answers the questions in `sound.md`)
- [ ] S-03 owner decision on D-37; then mark it active/superseded and amend D-33
- [ ] S-04 sources: own/CC0 masters in `src/assets/audio/` (log in `docs/credits.md`), `pnpm audio:build` (ffmpeg -> Opus + AAC sprite + typed manifest), audio size cap in `check:media`
- [ ] S-05 engine: `src/client/sound/` (engine, cues, sprite, procedural), replace `sound.ts`; first-screen JS <= 40 kB gz; update `docs/effects.md` Sound
- [ ] S-06 events + cues: `tv:press`, `tv:shelf`, `vcr:play`/eject, per the cue table; gate by tier/reduced motion/FX OFF
- [ ] S-07 mix pass on laptop speakers, phone, headphones with the owner; tune levels in the cue table

## L2: polish
- [ ] P-02 `sitemap.xml` (needs `SITE_URL`)
- [ ] P-03 lens effect on project images (WebGL in the shared field)
- [ ] P-04 Lighthouse pass (mobile >= 95)

## Tech debt (fix when touching the file)

## Release (needs owner)
- [ ] R-01 choose host, set `SITE_URL`, deploy, post-deploy checks (`docs/deploy.md`)
- [ ] R-02 acceptance checklist + `docs/release.md`, tag `v1.0.0` (approval)

## Done
- [x] T-14 handoff docs (`docs/brief.md`, `docs/owner.md`, `docs/requirements.md`) + photo pipeline (`docs/media.md`)
- [x] S-00 repo, toolchain, i18n x3, tokens, Channel/HUD, block registry, hero, field core, FX toggle, gates, docs (v0.1.0 candidate)
- [x] T-01 screen.ts split into core/measure/marks modules; no OVER_LIMIT entries left
- [x] F-01 intro: CSS power-on + field etch (uIntro), once per session, `?intro=1|0`, skip on input, none in static/reduced motion/FX off
- [x] F-02 cursor reticle: `src/client/cursor.ts`, substepped critically damped spring quantised to cells, brackets on a/button/summary/[data-cursor], native cursor hidden only after mount, off on touch/static
- [x] F-03 hover: `.print` stepped underline (ExtLink), Handjet `wght` lock-in on channel h2 enter (scroll-driven)
- [x] F-04 channel title type-in: `animation-timeline: view()` steps(14); no support or reduced motion = static visible
- [x] M-01 `MediaItem`/`MediaKind` in `blocks/types.ts`, `components/MediaShelf.astro` (list + panel + CSS cards, Esc closes), dev-only demo `src/pages/demo/` (DEMO=1 or dev)
- [x] M-02 `effects/media3d` shelf objects (now three.js, W-07)
- [x] P-01 OG: `public/og.png` 1200x630 from our hero + field (`pnpm og` after build), og/twitter meta x3 locales, JSON-LD `Person` (name + url) only when `SITE_URL` set
- [x] W-01 channel remote: 1-9, PageUp/PageDown, HUD menu, CH-0N OSD; no empty-field gap; tear only on real jumps
- [x] W-02 VHS rewind: `gl/tape.ts` scroll velocity -> bands, smear, head-switch shear, stepped frame catch; ~0 below 2500 px/s
- [x] W-03 phosphor persistence: `gl/targets.ts` ping-pong, bright cells decay 0.86/frame@60
- [x] W-04 screen off/on: `client/power.ts` + `.power` evenodd clip collapse (line -> dot), power-on reverse; tab hide / 60 s idle; off in static/reduced motion/FX off
- [x] W-05 sound: SND toggle (`localStorage.snd`, default off), lazy `client/sound.ts` WebAudio hum/hiss/click/tick/whir, grain pulse via `--snd`
- [x] W-06 VCR: `components/Vcr.astro` (drop / Insert button / Eject), `programFromSeed` field look per tape, OSD PLAY + title, tear + click; demo in `/demo/media/`
