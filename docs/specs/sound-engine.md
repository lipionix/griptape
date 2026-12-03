# Sound engine and architecture

Status: ACCEPTED (D-37, owner t41u, option B). Style, cues, sourcing: `docs/specs/sound.md`. Constraints: lazy chunk, SND opt-in (D-37), first-screen JS <= 40 kB gz (`check:dist` counts lazy chunks too), no new dependency without ADR (AGENTS).

## Engines compared (sizes measured 2026-12-03 with esbuild, minified + gzip)
| Option | gz | Maturity | Verdict |
|---|---|---|---|
| Raw Web Audio (today, 1.2 kB) | ~3-5 kB with registry | platform API, all browsers | chosen (B) |
| Howler 2.2.4 | 10.2 kB | last release 2023-09-19, Snyk "inactive", 364 open issues | no: HTML5 fallback and codec sniffing solve old-browser problems we do not have; adds a dep |
| Tone.js (`latest` 15.1.22; 15.5.x active, release 2026-11-20) | 70.1 kB (Synth + NoiseSynth + Filter) | very active | no: breaks the 40 kB budget; built for music, we trigger one-shots |
| ZzFX 1.4.0 (2026-10-01, MIT) | 1.2 kB | tiny, stable | no as engine: chiptune character, no bus/ducking; fine as idea source |
| AudioWorklet | extra file | all current browsers | not now: no latency gain for one-shots; use only for a real-time bitcrusher if the owner later wants it |

## Platform facts (checked 2026-12-03)
- Unlock: create/resume `AudioContext` inside a click/keydown handler; iOS can set state `interrupted` (call, tab switch): resume on `visibilitychange` and on the next gesture.
- iOS silent switch mutes Web Audio by default (`ambient` session). Decided (t41u): keep it; do not set `navigator.audioSession.type = 'playback'`.
- Opus: WebM works in Safari 17.4+ (blob bug fixed 17.5), full `audio` element support on iOS 18.4+; Opus in MP4 since Safari 17. Ship Opus/WebM + AAC/M4A fallback, pick with `canPlayType`. Chrome/Firefox: Opus everywhere.
- Latency: hardware-bound (10-40 ms); buffer sources start on the audio clock. Never create nodes per hover; reuse buses.

## Options (owner t41u chose B)
- A: polish procedural. Same engine, new recipes (proper transients, resonant bodies, variants baked via `OfflineAudioContext`). 0 assets, +3 kB. Rejected: foley stays synthetic.
- B (chosen): hybrid. Raw Web Audio engine + one sprite of ~16 one-shots (Opus/AAC, <= 120 kB, fetched only when SND is on) + procedural beds/sweeps/rewind. +4 kB JS, no dependency.
- C: Howler sprite + procedural. +10 kB, dependency, no gain over B. Rejected.

## Architecture (B), `src/client/sound/`
- `engine.ts`: lazy `AudioContext`; buses `sfx`, `bed` -> `master` -> `DynamicsCompressor` (limiter) -> out; `--snd` analyser tap stays; suspend on hidden tab, resume on visible; master ramp for mute; leave the iOS session `ambient`.
- `cues.ts`: typed registry `const CUES = { 'ui.tick': { sprite: 'tick', bus: 'sfx', db: -30, variants: 3, detune: 40, limitMs: 60, voices: 2 } } as const satisfies Record<string, CueDef>`; `type CueId = keyof typeof CUES`; `play(id)` = round-robin variant, random detune/level, limit, voice steal.
- `sprite.ts`: fetch bytes (idle, only if `prefs.sndOn()`), `decodeAudioData` after the gesture, slice into per-cue `AudioBuffer`s (sample-accurate, no seams).
- `procedural.ts`: parametric voices only (static with step gate, rewind motor, power sweeps, bed).
- `index.ts` (`startSound`, signature unchanged): maps events to cues: `tv:jump`, `tv:power-off|on`, pointerover, plus new `tv:press`, `tv:shelf` (S-06; document in `docs/architecture.md`). No `vcr:play`: the insert deck is gone.
- Ducking: hero cues (`channel.switch`, `power.*`) pull `bed` and hover ticks down 9 dB (30 ms attack, 300 ms release) via `setTargetAtTime`.
- Gating: cue plays only if its visual twin plays (`ctx.tier`, reduced motion, FX OFF; ticks/presses exempt); none while `document.hidden`; hover ticks off on touch. `bed.room` fades in only during activity, never as a constant loop.
- Preload: SND off = zero audio bytes. SND on at load: fetch on idle, decode on first gesture; procedural cues work before decode ends.
- Assets: masters in `src/assets/audio/*.wav` (CC0 only: Kenney or Freesound CC0, licence in `docs/credits.md`), `pnpm audio:build` (ffmpeg) writes sprite + typed manifest; `check:media` gains an audio size cap.

## Add a cue (after S-05)
1. Add a CC0 WAV (or a recipe in `procedural.ts`); log it in `docs/credits.md`; run `pnpm audio:build`.
2. Add a row to `CUES` and to the table in `docs/specs/sound.md`.
3. Call `play('<id>')` from the event map; for a new event, dispatch it from the owner module.
4. Check levels on laptop speakers, phone and headphones; `pnpm verify`.
