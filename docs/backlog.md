# Backlog

Priority order. IDs are stable; tick `[x]` and move to Done when finished. Ladder: L0 must (content + structure), L1 field polish, L2 extras. Freeze 2026-12-06 12:00.

## L0: required content (blocks need owner facts)
- [ ] B-08 kk native review (needs owner to arrange)

## L1: look and feel
- [x] F-05 per-block field programs tuned once all blocks exist (D-53 hand laws, 2026-12-03)
- [ ] F-06 measure fps on a real integrated GPU; tune governor thresholds
- [ ] F-07 after owner copy lands, audit en/kk/ru prose for dangling short words at 390 and 1440 px; use `\u00A0` only for confirmed pairs. No blanket regex or DOM pass; revisit a build-time helper only if cases recur. See `docs/content.md`.

## L1: media shelves (`docs/specs/media-3d.md`)
- [ ] M-06 tune at 390 px + lite tier; keyboard-only pass

## L1: wow effects (owner t25u)
- [x] W-07 three.js shelves + post dither (D-34, replaces D-24/D-28)

## L1: sound redesign (D-59 active, supersedes D-37; `docs/specs/sound.md`, `docs/specs/sound-cues.md`, `docs/specs/sound-engine.md`)
- [x] S-01 research: style, sourcing, engines, platform facts
- [x] S-02 specs + Proposed ADR D-37
- [x] S-03 owner t41u + D-59 revision: pure procedural retro/8-bit + CRT hardware Web Audio synthesis (0 audio files, 0 deps, 37 cues); keep opt-in SND, quiet hover tick, activity-only bed, iOS silent switch (`ambient`).
- [ ] S-04 PCM chip synth & recipes: build `src/client/sound/synth.ts` (12.5/25/50% pulse, 4-bit quantized triangle, 7/15-bit LFSR noise, 60 Hz stepped envelopes/arps, 2-op FM, bitcrush) and `src/client/sound/recipes.ts` covering all 37 cues in `docs/specs/sound-cues.md` (lazy per-cue 2-4 variant `AudioBuffer` cache, pentatonic harmonic anchor, indexed pitch/mode families). Zero audio files, zero new deps, each file <= 300 lines.
- [ ] S-05 Web Audio engine & live voices: replace `src/client/sound.ts` with `src/client/sound/` (`engine.ts`, `live.ts`, `index.ts`; keep `startSound()`). Buses `ui`/`fx`/`bed` -> `master` -> CRT speaker shaper (`HPF 100 Hz` + `LPF 8.5 kHz` + soft clip) -> `-3 dBFS` limiter -> `--snd` analyser. Round-robin variants, detune/gain jitter, pointer-X micro-pan (`±0.22`), `-9 dB` ducking, rate limits, voice stealing, hidden-tab suspend + iOS `interrupted` resume, `ambient` session, graceful `SND: OFF` tail. Live voices on `ticker` (30 fps): `tape.rewind` + `tape.catch`, `cursor.scan`, activity-only `bed.room`. Expose `window.__sound` under `?debug`. Total non-3D JS <= 40 kB gz. Update `docs/effects.md` Sound.
- [ ] S-06 event wiring & emitters: add `src/client/sound/events.ts` with prioritized DOM delegation (strict anti-double-trigger, 1 cue per click) + `window` listeners (`tv:jump`, `tv:power-*`, `lang:changed`, `field:preview`, `details.menu` `toggle`) and gating (`fxOn`/reduced motion/static/touch). Emit 4 tiny `CustomEvent`s: `tv:degauss` (`boot.ts`, `eggs.ts`), `tv:egg` (`eggs.ts`), `tv:shelf` (`media3d/input.ts`, `client/shelf.ts` without echo), `tv:scan` (`cursor.ts`), plus `detail: { ch }` on `tv:jump`. Document events in `docs/architecture.md`.
- [ ] S-07 audition & mix pass: test every cue via `?debug` `window.__sound`, verify zero clipping / double-triggers / idle hum on laptop speakers, phone and headphones; tune peaks in `docs/specs/sound-cues.md`; `pnpm verify` + `pnpm test:smoke`.

## L2: polish
- [ ] P-02 `sitemap.xml` (needs `SITE_URL`)
- [ ] P-03 lens effect on project images (WebGL in the shared field)
- [ ] P-04 Lighthouse pass (mobile >= 95)

## Tech debt (fix when touching the file)

## Release (needs owner)
- [ ] R-01 choose host, set `SITE_URL`, deploy, post-deploy checks (`docs/deploy.md`)
- [ ] R-02 acceptance checklist + `docs/release.md`, tag `v1.0.0` (approval)

## Done
- [x] W-08 drop the cassette-insert deck (D-46)
- [x] W-09 distinct shelf layouts and a faster pointer tilt (D-47)
- [x] W-10 horizontal channel reel; no per-channel clock, bars or text plates (D-48, D-49)
- [x] W-11 language crossfade; FX fade; VCR glitch only on channel jumps (D-50)
- [x] W-12 pointer-cell readout in the HUD (D-51)
- [x] F-09 0 opens CH-10; 1-9 stay channels 0-8; PageDown and the channel menu still reach it
- [x] M-05 `books` shelf: The Martian, Bunin, three Dostoevsky novels, Chekhov's stories, The Long Walk. No covers (2026-12-03)
- [x] M-03 `films` shelf: I Am Legend, Amour, The Grey, The Revenant. No posters. The insert deck was removed the same day (D-46) (2026-12-03)
- [x] M-04 `albums` shelf: ten records (Eminem, J. Cole, NF, Logic, HARDY). Cap raised to 12 (D-44). No sleeves from photos (2026-12-03)
- [x] B-06 `contact` block: email, GitHub, Telegram, and a privacy note (storage allowlist, no tracking) (2026-12-03)
- [x] B-05 `future` block: Scandinavia, probably Norway, and the family he wants; no separate career plan because he did not give one (2026-12-03)
- [x] B-04 `projects` block: Omarchy Word Capture, a plugin for the Omarchy Linux distribution (one link) (2026-12-03)
- [x] B-03 `life` block: biology, neuroscience, psychology, a little Spanish, and Anki (interests, no links) (2026-12-03)
- [x] B-02 `learning` block: DevOps, SRE, platform, cloud, and Linux system administration (self-study, no links) (2026-12-03)
- [x] B-01 `education` block: KBTU bachelor's, admission 2024–2025; school No. 121 in Almaty, 11 grades, 2013–2024 (2026-12-03)
- [x] B-07 hero copy: lead, Almaty / KBTU place line, and `meta.description` from owner facts (2026-12-03)
- [x] T-15 `pnpm look`: shared headless screenshots (`scripts/look.mjs`, `docs/look.md`) so agents stop writing one-off Playwright scripts (D-43)
- [x] F-08 add tight DOM backing to footer notice and channel labels; bracket the top link
- [x] T-14 handoff docs (`docs/brief.md`, `docs/owner.md`, `docs/requirements.md`) + photo pipeline (`docs/media.md`)
- [x] S-00 repo, toolchain, i18n x3, tokens, Channel/HUD, block registry, hero, field core, FX toggle, gates, docs (v0.1.0 candidate)
- [x] T-01 screen.ts split into core/measure/marks modules; no OVER_LIMIT entries left
- [x] F-01 intro: CSS power-on + field etch (uIntro), once per session, `?intro=1|0`, skip on input, none in static/reduced motion/FX off
- [x] F-02 cursor reticle: `src/client/cursor.ts`, follows pointer 1:1 with a visual pull toward interactive targets within 4 cells (max half-cell); springs brackets to the hovered border box, 1 px outside (D-42); native cursor hidden only after mount, off on touch/static
- [x] F-03 hover: `.print` stepped underline (ExtLink), Handjet `wght` lock-in on channel h2 enter (scroll-driven)
- [x] F-04 channel title type-in: `animation-timeline: view()` steps(14); no support or reduced motion = static visible
- [x] M-01 `MediaItem`/`MediaKind` in `blocks/types.ts`, `components/MediaShelf.astro` (list + panel + CSS cards, Esc closes), dev-only demo `src/pages/demo/` (DEMO=1 or dev)
- [x] M-02 `effects/media3d` shelf objects (now three.js, W-07)
- [x] P-01 OG: `public/og.png` 1200x630 from our hero + field (`pnpm og` after build), og/twitter meta x3 locales, JSON-LD `Person` (name + url) only when `SITE_URL` set
- [x] W-01 channel remote: 1-9, PageUp/PageDown, HUD menu, CH-0N OSD; no empty-field gap; tear only on real jumps
- [x] W-02 VHS rewind: `gl/tape.ts` scroll velocity -> bands, smear, head-switch shear, stepped frame catch; ~0 below 2500 px/s
- [x] W-03 phosphor persistence: `gl/targets.ts` ping-pong, bright cells decay 0.86/frame@60
- [x] W-04 screen off/on: `client/power.ts` + `.power` evenodd clip collapse (line -> dot), power-on reverse; 60 s idle (tab hide does not sleep); off in static/reduced motion/FX off
- [x] W-05 sound: SND toggle (`localStorage.snd`, default off), lazy `client/sound.ts` WebAudio hum/hiss/click/tick/whir, grain pulse via `--snd`
- [x] W-06 VCR: `components/Vcr.astro` (drop / Insert button / Eject), `programFromSeed` field look per tape, OSD PLAY + title, tear + click; demo in `/demo/media/`
