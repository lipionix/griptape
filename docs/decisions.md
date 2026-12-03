# Decisions

Short ADR log. Append; to reverse one, add a row and mark the old one `superseded by D-nn`. Date = Asia/Almaty.

| ID | Date | Decision | Why | Status |
|---|---|---|---|---|
| D-01 | 2026-12-03 | Astro 7 static output, no adapter | content site; static runs on any host | active |
| D-02 | 2026-12-03 | TypeScript pinned `6.0.3` | `@astrojs/check` supports ^5/^6 only; TS 7 breaks `astro check` | active |
| D-03 | 2026-12-03 | Tailwind 4 via `@tailwindcss/vite`, tokens in `@theme static` | tokens readable by WebGL | superseded by D-21 |
| D-04 | 2026-12-03 | Zero runtime dependencies (no GSAP/Motion/three/Lenis/UI framework) | nothing in scope needs them; smaller, fewer breakages | active |
| D-05 | 2026-12-03 | One long page per locale, blocks = channels; no ClientRouter | simplest nav; one canvas lives on one page | active |
| D-06 | 2026-12-03 | One global WebGL2 field, 2 passes (cell sim + CRT display) | one context, consistent look, cheap | active |
| D-07 | 2026-12-03 | Single rAF ticker; tiers static/lite/full; `--cell` fixed per session | no competing loops; DOM lattice stays aligned | active |
| D-08 | 2026-12-03 | Palette mono + red `#ff3b1f`; Geist Mono + Handjet (>= 32 px) in all locales | owner taste; Kazakh coverage verified; JetBrains Mono lacks 6 kk letters | active |
| D-09 | 2026-12-03 | Heavy CRT in canvas, capped overlay above text, quiet zones, FX toggle | owner wants heavy CRT; text must stay >= 4.5:1 | active |
| D-10 | 2026-12-03 | Hosting undecided; output works on any static host | owner decision | active |
| D-11 | 2026-12-03 | Minimal tests: `pnpm verify` + 1 smoke file (cap 6) | catch heavy breakage without token burn | active |
| D-12 | 2026-12-03 | Trunk-based git on `main`, SemVer 0.x until `v1.0.0` submission | one agent at a time; see `docs/git.md` | active |
| D-13 | 2026-12-03 | Docs are for agents: routing table, size limits, `state.md` handoff | fresh agent onboarding in minutes | active |
| D-14 | 2026-12-03 | MIT licence, public repo `lipionix/griptape` | owner decision | active |
| D-15 | 2026-12-03 | Fonts as committed woff2 subsets, not a build step | reproducible via `scripts/build-fonts.sh`, no fonttools in CI | active |
| D-16 | 2026-12-03 | Contact via mailto, no forms | no server, minimal personal data | active |
| D-17 | 2026-12-03 | Biome 2.6 as the single lint+format tool, in `pnpm verify`; markdown excluded | one fast tool; padded md tables waste agent tokens | active |
| D-18 | 2026-12-03 | knip 6 as a manual `pnpm knip`, not in verify | dead code check without slowing the gate | active |
| D-19 | 2026-12-03 | Astro docs MCP optional (off by default); opencode/Claude configs hold no rules | AGENTS.md stays the single source of truth | active |
| D-20 | 2026-12-03 | Smoke serves `dist/` with `scripts/serve-dist.mjs` | `astro preview` allows one server per project | active |
| D-21 | 2026-12-03 | Drop Tailwind. Style in scoped `<style>` with `tokens.css` custom properties and a small reset in `global.css` | audit: no component used a utility; two styling patterns confuse agents; built CSS was preflight only | active |
| D-22 | 2026-12-03 | `check:style` enforces the design law (px, colours, gradients, inline style, literal text); 0/1/2 px and `@media` breakpoints exempt | docs must not claim gates that do not exist | active |
| D-23 | 2026-12-03 | Locale list only in `src/i18n/locales.ts`; block ids are snake_case | one source; ids double as i18n key prefixes | active |
| D-24 | 2026-12-03 | (superseded by D-34) 3D media shelves in raw WebGL2 inside the field canvas, lazy effect `media3d`; own generated labels, no real covers | three r187 minimal = 131 kB gz (3x the JS budget) and needs a 2nd context; owner: no real covers | superseded |
| D-25 | 2026-12-03 | Content split: UI words + one-off prose in i18n JSON; lists, facts, URLs, images and per-item `L10n` text in typed `src/blocks/<id>/data.ts`; images via astro:assets `Figure`; `pnpm new:block` scaffold; kk review in `src/i18n/review.json` | item text next to its facts; TS forces all 3 locales; no dynamic i18n keys; cold-agent simulation hit each of these gaps | active |
| D-26 | 2026-12-03 | Dependency baseline (all dev): `astro`, `typescript`, `@astrojs/check`, `@biomejs/biome`, `knip`, `@playwright/test`. Runtime deps: none. `check:arch` fails on any package without a row here | dependency creep is the cheapest rot to stop | active |
| D-27 | 2026-12-03 | Anti-entropy: `check:arch` gate (size, boundaries, unused effects, TODO ids, deps), manual `pnpm audit:entropy`, session-end checklist, maintenance pass doc | rot is cheaper to block in verify than to clean later; prose only where a gate cannot judge | active |
| D-28 | 2026-12-03 | (superseded by D-34) Effects draw into the one field canvas through `FieldHost.addLayer` (`src/lib/field.ts`); media3d code lives in its effect folder; stickers procedural (no label atlas); objects rest at 3/4 view | effects may not import `gl/`; text at cell resolution is unreadable (DOM caption carries the title); spine-out is mush at cell size | superseded |
| D-29 | 2026-12-03 | OG image is a committed screenshot of our own hero/field (`scripts/build-og.mjs`, 64-colour PNG); og:image, twitter:image and JSON-LD only with `SITE_URL` | needs absolute URLs; no third-party assets; JSON-LD carries no facts beyond the name | active |
| D-30 | 2026-12-03 | arcmarumo-style glitch adopted for channel switch, shelf select and shelf hover, without luminance flashes (flash part superseded by D-32) | owner t26u likes it; photosensitivity rule (<= 3 luminance swings/s) forbids their filter flashes and blue frame | active |
| D-31 | 2026-12-03 | Channel remote single-key shortcuts (1-9, PageUp/Down) allowed; off with FX OFF and inside inputs | owner t25u; WCAG 2.1.4 needs an off switch, FX OFF is it | active |
| D-32 | 2026-12-03 | Channel-switch glitch includes colour/luminance flashes, snow and one blue frame (arcmarumo parity); reduced motion / FX OFF disable it | owner t27u overrides the 3 flashes/s rule for these effects and accepts the risk | active |
| D-33 | 2026-12-03 | Sound opt-in: `localStorage.snd` added to the storage allowlist; procedural WebAudio only, lazy chunk, starts only from a user gesture | owner t25u approved the list incl. persisted SND; no audio files, no autoplay | superseded by D-37 |
| D-34 | 2026-12-03 | 3D shelves use three.js (`three` runtime, `@types/three` dev, both 0.187.0) in their own lazy chunk; one extra fixed transparent canvas (`.shelf3d`, `--z-shelf`) shared by all shelves is the documented exception to the one-canvas rule; separate `check:dist` budget 180 kB gz for the 3D chunk, first-screen JS stays <= 40 kB. Replaces D-24/D-28 (`FieldHost.addLayer` removed) | owner t27u wants real low-poly models with arcmarumo-like lacquer shading and smooth motion; three's renderer cannot share our raw WebGL2 context state safely, a second context only exists while a shelf is near | active |
| D-35 | 2026-12-03 | Site-wide motion follows arcmarumo: enter 800 ms `cubic-bezier(.16,1,.3,1)`, leave 420 ms `cubic-bezier(.7,0,.84,0)`, channel 900 ms steps(1), grain 0.9 s, springs omega 7-16 | owner t27u: very smooth motion like arcmarumo; values kept only where they fit (intro, OSD, hover glitch unchanged) | active |
| D-36 | 2026-12-03 | Photo pipeline: originals in `src/assets/<block>/`, `pnpm media:add` cleans them with Astro's bundled `sharp` (resolved via `astro`, no new package), `Figure` renders `<Picture>` AVIF + WebP, `check:media` gate | owner t29u; privacy (EXIF/GPS) and weight checked by a gate, not by memory | active |
| D-37 | 2026-12-03 | Sound redesign, option B (hybrid). Raw Web Audio, typed cue registry, one Opus/AAC sprite of CC0 one-shots (Kenney / Freesound CC0 only, <= 120 kB, fetched only when SND is on) + procedural beds/sweeps/rewind. No audio library, no own recordings (owner has no VCR/CRT/cassette), no Sonniss bundle (licence vs public repo). Keeps D-33 rules: opt-in, `localStorage.snd`, lazy chunk, starts only from a user gesture. Quiet hover tick kept. Ambient bed only during activity. iOS silent switch respected (do not set `audioSession` to `playback`). Specs: `docs/specs/sound.md`, `docs/specs/sound-engine.md` | owner t41u accepted B and the open questions; t39u: current sound feels wrong; Howler unmaintained, Tone.js 70 kB gz over budget, pure synthesis cannot do foley | active |
| D-38 | 2026-12-03 | Prevent dangling short words in prose with source-level non-breaking spaces for confirmed pairs; no blanket locale regex or client DOM pass. Reconsider build-time automation only if real copy shows recurring cases | precise, static fix avoids language heuristics; current long-form copy is still pending | active |
