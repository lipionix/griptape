# Sound redesign: style, synthesis & mix rules

Status: ACCEPTED (D-59, supersedes D-37). Cue catalog: `docs/specs/sound-cues.md`. Engine & wiring: `docs/specs/sound-engine.md`. Shipped today: `docs/effects.md` Sound (W-05). Implement: backlog `S-04`..`S-07`.

## Why pure procedural PCM wins over CC0 sprites (revision of D-37)
- Old `src/client/sound.ts` failed because of naive recipes (constant 50 Hz saw drone, bare sine lasers, triangle siren, unfiltered noise bursts, zero variation/ducking/limiting), NOT because synthesis cannot sound great.
- Owner direction (D-59): rich **retro, 8-bit & CRT-terminal SFX** across every interaction (HUD, channels, 3D shelves, pixel etch, Learning tuner, Anki cards, Word Capture, Linux/Konami easter eggs), self-generated with zero third-party audio files.
- Authentic 8-bit hardware (NES 2A03, Game Boy DMG, PC-speaker, SID/AY) IS mathematical synthesis: selectable pulse duty cycles, 4-bit quantized triangle, 7/15-bit LFSR noise, and 60 Hz stepped envelopes.
- Generating short PCM `AudioBuffer`s in TypeScript gives:
  - **0 kB audio assets** (no 120 kB Opus+AAC dual-codec sprites, no ffmpeg pipeline, no Freesound accounts/licences, zero network decode latency on `SND: ON`).
  - **Parametric families** (10 channels, 5 ascending Learning bands, 4 CRT dial levels, prev/next shelf directions, 3 waveform modes, 6 easter-egg outcomes) from a few tiny recipes.
  - **Cohesive sonic universe**: mechanical CRT/shelf cues share the exact same LFSR + 4-bit triangle + CRT speaker tone-shaper as 8-bit UI blips — no jarring mix of realistic studio samples and chiptune beeps.

## Sonic identity: "8-bit CRT broadcast terminal"
- Picture a **late-80s / 90s pixel CRT monitor + Arch TTY + NES/Game Boy sound chip + VHS deck** heard through a small warm broadcast speaker.
- **Tonal cues (8-bit / chip / terminal):** pulse waves (`12.5%`, `25%`, `50%` duty), 4-bit stepped triangle (`round(x * 7.5) / 7.5`), crisp 2-4 note micro-arpeggios, pitch/gain envelopes quantized to **60 Hz chip frames** (`1/60 s` steps — unmistakable retro snap, never mushy sine glides).
- **Tactile & hardware cues (CRT / VHS / vinyl / books / switches):** clocked **15-bit LFSR** (crisp TV snow, clicks, paper/sleeve rustle) & **7-bit LFSR** (metallic retro buzz, glitch, floppy/gear rattle), layered with 4-bit triangle thumps (`110–380 Hz`) and 2-op FM spring/coil wobble (CRT degauss, power thunk, VHS cassette clack).
- **Shared harmonic anchor:** UI & widget pitches stay inside **C major / A minor pentatonic (`C, D, E, G, A`)** (plus fifths/octaves) so rapid sequential clicks, Learning bands, and directory previews always feel musical and never clash.

## Anti-fatigue & studio polish (so 8-bit never annoys)
- **Silence is the default.** Zero audible idle hum or loop. `bed.room` fades in only during hero/continuous activity and decays to `0` after ~1.5 s of stillness.
- **CRT speaker tone-shaper (master bus):** high-pass `100 Hz` (laptop/phone speakers cannot reproduce sub-60 Hz and rattle), low-pass `8.5 kHz` (tames raw square harmonics so nothing pierces ears), gentle soft-clip warmth (`WaveShaperNode`), then `-3 dBFS` brickwall `DynamicsCompressor`.
- **Short & crisp:** UI cues `12–140 ms`, widgets/shelves `80–200 ms`, hero cues (`channel.switch`, `power.*`, `crt.degauss`, `egg.*`) `450–850 ms`.
- **Human variation:** every repeatable cue caches **2–4 micro-varied buffers** and plays with round-robin selection (never the same buffer twice in a row), random detune `±25..40 cents` (except exact musical pitches: `±8 cents`), and gain jitter `±1.5 dB`.
- **Subtle spatial micro-pan:** pointer-triggered cues map `clientX / innerWidth` to `pan ∈ [-0.22, +0.22]`; system/keyboard cues stay mono-centred (`0`).
- **Ducking:** hero cues (`channel.switch`, `power.*`, `crt.degauss`, `egg.konami`, `egg.tty`) pull `ui` and `bed` down `-9 dB` (30 ms attack, 280 ms release); `power.off` ducks `bed` to `0`.
- **Zero double-triggers:** a single user click fires at most ONE primary cue (priority rules in `docs/specs/sound-engine.md`).
- **No painful frequencies:** no pure tones > 8 kHz (no 15.7 kHz CRT flyback whine), no sub-60 Hz energy.

## Standing platform & UX rules (preserved from t41u)
- **Opt-in only:** HUD `SND` toggle (`localStorage.snd`, default off), never autoplays; `data-waiting` blinks until first user gesture if saved `on`.
- **Quiet hover tick kept:** `ui.tick` peak `-30 dBFS`, once per element, 60 ms rate limit, disabled on touch (`pointerType === 'touch'`).
- **iOS silent switch respected:** leave `navigator.audioSession` as default `ambient`; never force `'playback'`.
- **Tab visibility & iOS `interrupted`:** `ac.suspend()` on `document.hidden`, `ac.resume()` on visible and next gesture (handles iOS phone call / app switch).
- **Motion / FX gating:** visual-coupled cues (`channel.switch` static, `tape.rewind`, `power.*`, `crt.degauss`, `cursor.scan`, `ui.etch.*`, `ui.click_field`, `bed.room`) play only when their visual twin plays (`fxOn && !reducedMotion && tier !== 'static'`). Core UI cues (`ui.tick`, `ui.press`, `ui.link`, `ui.menu.*`, `ui.toggle.*`, `ui.copy`, `ui.lang`, `ui.crt_dial`, widget & shelf step clicks) still play when `SND: ON` and `FX: OFF`.
- **Visual grain tie-in:** master `AnalyserNode` continues writing `--snd` (`0..1` at 30 fps on `ticker`) for CRT grain modulation.
