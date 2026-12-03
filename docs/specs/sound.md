# Sound redesign: style, cues, sourcing

Status: PROPOSED (owner t39u picks; ADR D-37). Engine and code: `docs/specs/sound-engine.md`. Today: `docs/effects.md` Sound (W-05). Backlog S-01..S-07.

## Why it "feels wrong" (diagnosis of `src/client/sound.ts`)
- Constant 50 Hz saw hum: laptop/phone speakers drop < 150 Hz, so you hear a buzzy 100-180 Hz drone, not a TV. Beds that never stop tire the ear.
- Clicks/ticks = band-passed noise ("pfft"): no transient plus resonant body, same noise every time, so it machine-guns.
- Power sweeps are bare sines (laser/zap, not CRT). Rewind whir is a triangle 120-1000 Hz (siren).
- No press sound on buttons, no foley for cassette/vinyl/book, no pitch/level variation, no ducking, no limiter, mono.

## Style: "dry analog hardware, close-mic'd, mostly silent"
- Sound = a 90s CRT + VHS deck in a quiet room. Material palette only: plastic, relay/solenoid, tape motor, static, magnetic thump. No beeps, bleeps, synth pads, music.
- Silence is the default. Nothing loops audibly while idle; the bed fades in only around activity (channel glitch, rewind) and out after.
- Short (<= 300 ms except channel switch, power, rewind), dark (low-pass ~9 kHz), dry (no reverb), mono-centred with <= 20 % stereo width on static.
- Sound mirrors the picture: the channel-switch static is gated in the same `steps(1)` rhythm as the glitch (~24 steps/s, 900 ms). A cue plays only if its visual twin plays (reduced motion / FX OFF: UI ticks and presses only).
- Human feel: every cue has 2-4 variants + random detune +-40 cents + level +-1.5 dB; never the same twice in a row.
- No pure tone above ~8 kHz (flyback whine 15.7 kHz is inaudible to many, painful to some); no sub 60 Hz content (inaudible on laptops; use 120-400 Hz body for the thunk).
- How acclaimed sites do it (Igloo Inc, Lusion v3; rickcreates.com reports): toggle labelled "Sound: Off" in a corner, default off, start on gesture; sampled foley and music from the studio's sound designer (sound ~2.9 MB Igloo, ~1.3 MB Lusion), triggered by hover/scroll/transition. Ours is a UI-foley palette, ~0.1 MB.

## Cue list (peaks in dBFS before master; master -3 dBFS limiter)
| Cue | Trigger | Character | Dur | Peak |
|---|---|---|---|---|
| `ui.tick` | pointer enters a/button/summary (once per element, 60 ms limit) | tiny relay tac, 3-4 kHz body | 15 ms | -30 |
| `ui.press` | click on HUD buttons, shelf select | plastic button clunk, 300 Hz body + click | 70 ms | -20 |
| `channel.switch` | `tv:jump` | tuner ka-chunk, then stepped static with a band sweep 400 Hz-6 kHz, soft settle thunk | 900 ms | -14 |
| `tape.rewind` | fast scroll (> 2500 px/s), continuous | motor loop 90-250 Hz + gear band 1.5-3 kHz, rate follows speed, 150 ms fades | loop | -28 |
| `power.off` | `tv:power-off` | 120 ms thunk, soft descending fizz, final tic at the dot; bed ducks to 0 | 450 ms | -18 |
| `power.on` | `tv:power-on`, SND toggled on | degauss thoomp (150 Hz decaying wobble), rising static fade-in; also confirms SND on | 600 ms | -16 |
| `vcr.load` / `vcr.eject` | `vcr:play`, Eject | cassette seat clunk + motor spool 600 ms; eject = latch + spring | 700 ms | -18 |
| `shelf.cassette` / `.vinyl` / `.book` | hover/select a 3D object | plastic tap / sleeve slide / page flap (foley) | 80-250 ms | -24 |
| `bed.room` | optional, off by default | room tone -48 dBFS + faint tape hiss, only during activity | loop | -48 |

## Sourcing
- Verdict: hybrid. Foley (cassette, sleeve, book, buttons, degauss thunk) needs real recordings; continuous or parametric parts (static, rewind motor following scroll, power sweeps, hiss) stay procedural.
- Own recordings (best): phone voice memo of a cassette, pen/mechanical keyboard clicks, a real VHS/CRT if the owner has one; trim/filter/normalise with ffmpeg. Unique and licence-free; public-repo safe.
- Kenney UI Audio (50 files) and Interface Sounds (100): CC0 1.0, kenney.nl, verified 2026-12-03 (licence file text; aggregators re-checked 2026-08-24 and 2026-11-19). Clean game-UI clicks: usable as raw material for `ui.tick`/`ui.press` after darkening, not as the final character.
- Freesound: licence per file. Take CC0 only (search filter exists); CC-BY needs credit; never NC. Record id, author, URL, licence, date in `docs/credits.md`. Needs an account.
- Sonniss GDC 2026 bundle (free, no credit): do NOT use. Licence v2.0 (27 Aug 2026) forbids supplying the sounds as files to others, modified or not; our public MIT repo and static site would do exactly that. (No 2025 bundle exists.)
- Not verified, not recommended: Pixabay, ZapSplat, BBC archive (own terms). Ask the owner before using any other source.
- Budget: <= 120 kB for all audio files (Opus), enforced by a gate (S-04).

## Open questions for the owner
- Does he own a VCR, CRT, cassette player to record? Else we use CC0 + procedural.
- Hover tick wanted at all (default proposal: yes, very quiet)? Ambient bed: never / only during activity (proposal)?
- Silent-switch iPhones: respect it (proposal) or force playback?
