# Sound engine & wiring architecture (D-59)

Status: ACCEPTED (D-59, supersedes D-37). Style & mix: `docs/specs/sound.md`. Full cue catalog: `docs/specs/sound-cues.md`. Constraints: lazy chunk (`import('./sound')`), zero new npm deps (D-26), zero audio asset files, every file `<= 300` lines (`check:arch`), total non-3D JS `<= 42 kB gz` (`check:dist`).

## Module layout (`src/client/sound/`, replaces `src/client/sound.ts`)
Keep the folder importable as `./sound` from `src/client/boot.ts` (`index.ts` exports `startSound(): () => void`, signature unchanged).
1. **`synth.ts`** (~170 lines, zero DOM, pure PCM math):
   - Renders mono `Float32Array` -> `AudioBuffer` at `ac.sampleRate` (single helper `renderBuffer(ac, dur, fn)`).
   - Primitives:
     - `pulse(phase, duty)`: duty `0.125 | 0.25 | 0.5` (authentic NES/GB timbre; optional simple polyBLEP or band-limited master LPF at 8.5 kHz).
     - `tri4(phase)`: 4-bit quantized triangle `Math.round(tri * 7.5) / 7.5` (warm odd harmonics audible on laptop speakers).
     - `createLfsr(mode: 15 | 7, seed)`: authentic NES/GB clocked shift-register noise (`15`-bit crisp static/clicks/paper, `7`-bit metallic buzz/glitch/gears) with programmable clock rate `hz`.
     - `stepEnv(t, steps, rate = 60)`: 60 Hz chip-frame stepped pitch/amplitude sequences for crisp retro arps & drops.
     - `fm(t, carrier, modHz, index)` + simple 1-pole `lowpass` / `bandpass` / `bitcrush(sample, bits)` helpers inside the PCM loop so no `AudioWorklet` is needed.
2. **`recipes.ts`** (~220 lines):
   - Exports `CueId` union, `CUES` metadata table (`bus`, `db`, `variants`, `detune`, `limitMs`, `voices`, `duck?`, `animOnly?`, `noTouch?`), and `getBuffer(ac, id, variant, param?)`.
   - Lazy per-cue `AudioBuffer` cache (`Map<string, AudioBuffer[]>`) generated on first trigger (< 1 ms per cue) — never blocks `SND: ON` unlock.
   - Indexed/parametric cues (`ui.crt_dial` 0..3, `channel.preview` 0..9, `learning.band` 0..4, `learning.mode` 0..2, `life.card.flip` 0..1, `egg.cmd` 0..2, `shelf.*.open` 0..1) cache by `${id}:${param}` so each stays fast & zero-GC.
3. **`live.ts`** (~140 lines):
   - Manages continuous voices on the single shared `ticker.add(..., { fps: 30 })` (never own `rAF`/`setInterval`!):
     - `tape.rewind` + `tape.catch`: reads `main#main` `scrollLeft` (fallback `scrollY`); silent `< 2500 px/s`, ramps up smoothly to `9000 px/s`; fires `tape.catch` once when dropping back below threshold after a fast rewind.
     - `cursor.scan`: triggered by `tv:scan` (`{ active, y }`); subtle 8 Hz quantized tick pulse pitching with `y`, stops immediately on `active: false`.
     - `bed.room`: pre-rendered 2 s loopable 15-bit breath buffer on `bed` bus; `pokeBed()` fades gain from `0` to `-46 dBFS` (120 ms) on hero/continuous cues and schedules decay back to `0` after `1.5 s` of stillness.
4. **`engine.ts`** (~150 lines):
   - Lazy `AudioContext` (created inside gesture), `visibilitychange` suspend/resume + iOS `interrupted` recovery on next gesture; leave `navigator.audioSession` as default `ambient`.
   - Signal graph: `ui`, `fx`, `bed` `GainNode`s -> `master` `GainNode` -> **CRT Speaker Shaper** (`HPF 100 Hz` -> `LPF 8500 Hz` -> gentle `WaveShaperNode`) -> `DynamicsCompressorNode` (threshold `-6`, knee `6`, ratio `12`, attack `0.003`, release `0.12`, output capped ~`-3 dBFS`) -> `AnalyserNode` (`fftSize 256`, writes `--snd` 0..1 at 30 fps) -> `ac.destination`.
   - `play(id, opts?: { param?, pan?, dir?, force? })`: checks `document.hidden`, gating, per-cue `limitMs` rate limit, voice cap (`voices` stealing oldest), picks round-robin variant (never same twice in a row), applies detune + `±1.5 dB` jitter + optional `StereoPannerNode` (`pan ∈ [-0.22, +0.22]`), applies `-9 dB` ducking when `CUES[id].duck` is set, pokes `bed.room` on hero cues.
   - **Graceful `SND: OFF` shutdown:** `close()` unbinds listeners immediately, plays `ui.toggle.off` (85 ms), ramps `master` to `0` at 100 ms, and closes `AudioContext` after 130 ms (cancel timer if reopened).
5. **`events.ts`** (~150 lines):
   - Prioritized click/pointer delegation + `window` event listeners (see Wiring below) so **one user click fires at most ONE primary cue** (never `ui.press` + `ui.copy`, or `ui.press` + `channel.switch`).
   - Computes `pan = clamp((clientX / innerWidth - 0.5) * 0.44, -0.22, 0.22)` on pointer events.
6. **`index.ts`** (~60 lines):
   - Exports `startSound(): () => void`; starts `engine` + `live` + `events`; plays `sound.on` confirmation when toggled on via button click.
   - When `?debug` is present, exposes `window.__sound = { list: () => CueId[], play: (id, opts?) => void }` for direct console auditioning.
7. **`vinyl-render.ts` + `vinyl.ts`**:
   - Render album PCM in short main-thread slices, yielding with `scheduler.yield()` where available and `setTimeout(0)` elsewhere. Abort stale renders between slices; never block a click/channel event for a full track.
   - Keep the current track audible until a requested track is ready, then cache the `AudioBuffer` by album index. `SND: OFF` aborts pending rendering.
   - Give each vinyl voice its own gain node so crossfade automation stays independent; share the low-pass filter and keep its stop sweep separate from track switches.

## Event wiring & tiny emitter additions (respecting `check:arch`)
Blocks (`src/blocks/<id>/`) may NOT import `client/` or `lib/` (except `lib/program.ts`), so communication uses `window` `CustomEvent`s (already used by `pixel:etch`, `field:preview`, `tv:jump`). All DOM delegation lives inside lazy `src/client/sound/events.ts`, so `SND: OFF` costs 0 bytes & 0 listeners.
- **Prioritized click delegation in `events.ts`** (first match wins, returns early):
  1. Suppress generic `ui.press` on: `[data-snd-toggle]`, `a[data-jump]`, `[data-ch-step]`, `a[data-lang]`, `details.menu summary`, `[data-carousel-stage]`.
  2. Specific controls: `[data-fx-toggle]` -> `ui.toggle.on|off`; `[data-crt-dial]` -> `ui.crt_dial`; `[data-session-clock]` -> (handled by `tv:degauss`); `[data-copy]` -> `ui.copy`; `[data-set-wave]` -> `learning.mode`; `[data-tune] .hit` -> `learning.band` (click); `.arch` -> `learning.arch`; `[data-flip]` -> `life.card.flip`; `[data-pick], [data-next]` -> `life.card.pick`; `[data-artist-jump]` -> `music.artist`; `[data-cap-btn]` -> `projects.capture`; `a[target="_blank"]` -> `ui.link`.
  3. Pixel-etch headings (`h1.name, .strip .h2, [data-mask], [data-etch], .card-title, .pt`) -> `ui.etch.click` (do NOT fire on programmatic `pixel:etch` from channel/lang switches!).
  4. Fallback interactive (`button, summary, .pip`) -> `ui.press`.
  5. Empty background click (non-interactive, non-stage) -> `ui.click_field`.
- **Existing `window` events wired:** `tv:jump` (add `detail: { ch }` in `boot.ts`), `lang:changed`, `field:preview`, `details.menu` `toggle` event.
- **4 tiny new `CustomEvent`s to dispatch** (document in `docs/architecture.md` when S-06 lands):
  - `tv:degauss` — dispatch in `boot.ts` (`[data-session-clock]` click) and `eggs.ts` (field dblclick).
  - `tv:egg` (`detail: { kind: 'konami' | 'ok' | 'ping' | 'warn' | 'tty' | 'devnull' }`) — dispatch in `eggs.ts`.
  - `tv:shelf` (`detail: { kind: 'vinyl' | 'cassette' | 'book', action: 'step' | 'open' | 'close' | 'drag', dir?: -1 | 1, pan?: number }`) — dispatch in `src/effects/media3d/input.ts` and `src/client/shelf.ts` (avoid double-firing when `shelf:set` -> `shelf:change` echoes!).
  - `tv:scan` (`detail: { active: boolean, y?: number }`) — dispatch in `src/client/cursor.ts` when hold-to-scan toggles & moves.

## Verification checklist (for the implementing agent)
1. `pnpm verify` green (every file `<= 300` lines, boundaries intact, non-3D JS `<= 42 kB gz`).
2. `pnpm test:smoke` green (0 console/page errors, `SND: OFF` stays zero-network & clean).
3. Open `?debug`, enable `SND: ON`, run `window.__sound.list()` and audition every cue via `window.__sound.play(id)`; verify zero clipping, zero double-triggers on clicks, silence at rest, `FX: OFF` gating, and tab-hide mute.
4. Mix check (`S-07`) with owner on laptop speakers, phone, and headphones.
