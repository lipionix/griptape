# Sound cue catalog (D-59)

Complete map of all **37 cues** for `src/client/sound/`. Style & mix rules: `docs/specs/sound.md`. DSP primitives, architecture & wiring: `docs/specs/sound-engine.md`. Peaks are dBFS before master limiter (`-3 dBFS`). Buses: `ui`, `fx`, `bed`.

## A. Global UI & Chrome (13 cues)
| Cue | Trigger | 8-bit / CRT recipe | Dur | Peak | Bus | Gate |
|---|---|---|---|---|---|---|
| `ui.tick` | `pointerover` interactive target (1/el, 60 ms limit) | 12.5% pulse micro-blip `1.6 kHz` + 15-bit LFSR click | 14 ms | -30 | ui | no touch |
| `ui.press` | Fallback click (`button`, `summary`, `.pip`) | 7-bit snap (4 ms) + 25% pulse drop `520→180 Hz` | 48 ms | -20 | ui | always |
| `ui.link` | Click `a[target="_blank"]` (`ExtLink`) | 2-step 25% pulse portal chirp `E5→B5` | 75 ms | -21 | ui | always |
| `ui.menu.open` | `details.menu` toggled open | 2-step rising latch `A4→E5` (25% pulse + tick) | 58 ms | -21 | ui | always |
| `ui.menu.close` | `details.menu` toggled closed | 2-step falling latch `E5→A4` (25% pulse) | 48 ms | -22 | ui | always |
| `ui.toggle.on` | `[data-fx-toggle]` turned ON | 3-step rising chip relay `C5→E5→G5` (25% pulse) | 95 ms | -18 | ui | always |
| `ui.toggle.off` | `[data-fx-toggle]` OFF, or `SND` OFF (before close) | 2-step falling relay `G4→C4` + soft pop | 85 ms | -18 | ui | always |
| `ui.crt_dial` | `[data-crt-dial]` click (`step: 0..3`) | Click + 50% sq pitch `260/340/440/580 Hz` + scaled 15-bit fizz | 68 ms | -19 | ui | always |
| `ui.lang` | `lang:changed` (`EN/KK/RU` instant morph) | 4-step teletext/modem 12.5% pulse packet + tiny LFSR burst | 140 ms | -19 | fx | always |
| `ui.copy` | `[data-copy]` click (Contact clipboard) | Crisp 8-bit confirm double-blip `G5→C6` (50% sq) | 110 ms | -18 | ui | always |
| `ui.click_field` | Click empty field (`clickfx.ts` burst, non-control) | Soft 4-bit tri ping `320→210 Hz` + 15-bit spark, panned | 65 ms | -26 | fx | anim |
| `ui.etch.click` | User click on pixel-etch heading (`etch.ts`) | 6-8 fast stepped random 12.5% pulse ticks `600–2400 Hz` + 7-bit crunch | 175 ms | -22 | ui | anim |
| `ui.etch.spark` | Hover shimmer on display text (`etch.ts`, 140 ms limit) | Whisper-quiet single-grain 7-bit bit-sparkle | 12 ms | -34 | ui | anim, no touch |

## B. Broadcast, TV & Field System (8 cues)
| Cue | Trigger | 8-bit / CRT recipe | Dur | Peak | Bus | Gate |
|---|---|---|---|---|---|---|
| `channel.switch` | `tv:jump` (`ch: 0..9`) | VHF ka-chunk (4-bit tri + snap) -> stepped 24 Hz 15/7-bit snow -> soft ch-indexed settle tone (ducks) | 680 ms | -14 | fx | anim (chunk-only if FX OFF) |
| `channel.preview` | `field:preview` non-null (Hero dir hover, 70 ms limit) | Short 12.5% pulse tuner detent, ch `0..9` ascending pentatonic | 36 ms | -27 | ui | no touch |
| `tape.rewind` | Continuous reel scroll velocity `> 2500 px/s` | Live bitcrushed motor (4-bit tri `85–220 Hz`) + 7-bit gear chatter, tracks speed, 120 ms fades | loop | -26 | bed | anim |
| `tape.catch` | Rewind stops after velocity `> 2500 px/s` | Short mechanical tape-head brake clunk (`240→95 Hz` tri + click) | 90 ms | -21 | fx | anim |
| `tv.boot` | Page-load boot (`html[data-intro]`, `startSound()`) | Relay click + HV static fizz over a `120 Hz` tri hum swell, dies before the raster is up | 420 ms | -20 | fx | always |
| `sound.on` | `SND` toggled ON | Relay click + mini degauss thump + rising static + subtle 3-note POST chime `C5→G5→C6` (25% pulse) | 540 ms | -15 | fx | always |
| `crt.degauss` | `tv:degauss` (HUD clock click, field dblclick) | Iconic `60/120 Hz` damped FM magnetic coil wobble + HV static crackle (ducks) | 680 ms | -14 | fx | anim |
| `cursor.scan` | `tv:scan` (`active`, `y` 0..1; hold bg > 140 ms) | Live rhythmic 8 Hz quiet oscilloscope sonar tick, pitch tracks `y`, stops immediately on release | loop | -29 | bed | anim, no touch |

## C. 3D Media Shelves (7 cues; all via `tv:shelf`)
| Cue | Trigger (`kind` + `action`) | 8-bit / CRT recipe | Dur | Peak | Bus | Gate |
|---|---|---|---|---|---|---|
| `shelf.vinyl.step` | `vinyl` + `step` (wheel/click/arrows/pip) | Filtered 15-bit cardboard sleeve swoosh + warm 4-bit needle pop (`dir` ±60 cents) | 95 ms | -21 | fx | always |
| `shelf.vinyl.open` | `vinyl` + `open` / `close` (click center disc) | Open: sleeve slip + rising turntable purr (`140→260 Hz`); Close: reverse tuck | 175 ms | -20 | fx | always |
| `shelf.vhs.step` | `cassette` + `step` | Hollow plastic clack (7-bit burst + dual bandpass knocks `420 Hz` & `1150 Hz`) | 85 ms | -20 | fx | always |
| `shelf.vhs.open` | `cassette` + `open` / `close` | Open: chunky VHS deck latch snap; Close: crisp return click | 155 ms | -19 | fx | always |
| `shelf.book.step` | `book` + `step` | Soft muted wooden slide + crisp 15-bit paper rustle | 100 ms | -22 | fx | always |
| `shelf.book.open` | `book` + `open` / `close` | Open: 3-grain fluttering page-fan burst; Close: muted soft cover thump | 185 ms | -20 | fx | always |
| `shelf.drag` | Any `kind` + `drag` (integer slot crossing, 55 ms limit) | Tiny tactile ratchet detent tick matched slightly to `kind` | 22 ms | -26 | ui | anim |

## D. Bespoke Channel Widgets (12 cues)
| Cue | Trigger | 8-bit / CRT recipe | Dur | Peak | Bus | Gate |
|---|---|---|---|---|---|---|
| `learning.band` | `[data-tune]` hover (`-28 dBFS`) / click (`-20 dBFS`), `idx: 0..4` | Ascending pentatonic lock `C5, D5, E5, G5, A5` (25% pulse; click adds octave shimmer) | 42/85 ms | -28/-20 | ui | hover no touch |
| `learning.mode` | `[data-set-wave]` click (`mode: 0..2`) | `0 BUS`: stepped data burst; `1 WAVE`: 4-bit tri ping; `2 PULSE`: sharp 12.5% pulse chirp | 90 ms | -19 | ui | always |
| `learning.arch` | `.arch` click (`// i use arch btw`) | Playful 3-note PC-speaker TTY beep `A4→C#5→E5` (50% sq) | 130 ms | -19 | ui | always |
| `life.card.pick` | `[data-pick]`, `[data-next]` click (Anki deck) | 6-step 15-bit CRT wipe swoosh (matches CSS `steps(6)`) + crisp card blip | 110 ms | -21 | ui | always |
| `life.card.flip` | `[data-flip]` click (`side: front\|back`) | Front→Back: `D5→A5` chirp + paper snap; Back→Front: `A5→D5` | 95 ms | -20 | ui | always |
| `music.artist` | `[data-artist-jump]` click (Albums) | Warm 4-bit triangle bass pluck `C3→G3` + subtle vinyl click | 110 ms | -20 | ui | always |
| `projects.capture` | `[data-cap-btn]` click (Word Capture) | 4-step mechanical word-grab snap `C6→G5→C6` (12.5% pulse, matches CSS `steps(4)`) | 120 ms | -18 | ui | always |
| `viking.grab` | `tv:viking` `grab` (CH-09 Viking) | 2-step 25% pulse pickup `G4→D5` | 88 ms | -20 | ui | always |
| `viking.throw` | `tv:viking` `throw` / `hop` | Throw: 3-step pulse + bandpass whoosh; Hop: 3-note rising arp `D4→A4→D5` | 95 ms | -20 | fx | always |
| `viking.bounce` | `tv:viking` `bounce` (floor) | 3-step 4-bit tri drop `210→92 Hz` + 7-bit crunch | 75 ms | -21 | fx | always |
| `viking.bonk` | `tv:viking` `bonk` (wall/ceiling) | 7-bit knock + 50% sq `E4→C4` | 70 ms | -20 | fx | always |
| `viking.explode` | `tv:viking` `explode` (hard throw slam) | Stepped 15/7-bit LFSR clock-drop blast + 4-bit tri/FM sub-boom `190→38 Hz`, 5-bit crush (ducks) | 560 ms | -14 | fx | anim |

## E. IT / Linux Easter Eggs & Activity Bed (5 cues)
| Cue | Trigger | 8-bit / CRT recipe | Dur | Peak | Bus | Gate |
|---|---|---|---|---|---|---|
| `egg.konami` | `tv:egg` `konami` (`↑↑↓↓←→←→BA`) | 6-note rising 8-bit secret arp `C5-E5-G5-C6-G5-C6` (25% pulse + tri bass) -> glitch stutter (ducks) | 680 ms | -14 | fx | anim |
| `egg.cmd` | `tv:egg` `ok` / `ping` / `warn` (typed cmds) | `ok` (`:q!,wq,arch,btw,uptime`): 3-note success; `ping`: dual `1.2 kHz` sonar echo; `warn` (`sudo,rmrf`): 2× low `180 Hz` buzz | 180–220 ms | -17 | fx | anim |
| `egg.tty` | `tv:egg` `tty` (triple-click red dot) | 4-note telemetry satellite lock arp + resonant degauss tail (ducks) | 480 ms | -15 | fx | anim |
| `egg.devnull` | `tv:egg` `devnull` (click footer notice) | 60 Hz stepped downward pipe-to-null swoop `880→140 Hz` + pop | 160 ms | -21 | fx | anim |
| `bed.room` | Activity-only (wakes on `channel.switch`, `sound.on`, `crt.degauss`, `tape.rewind`, `egg.*`) | Band-limited CRT breath + faint 15-bit tape air; fades out to `0` after 1.5 s stillness | loop | -46 | bed | anim |

Notes: `anim` gate = `prefs.fxOn() && !reducedMotion && tier !== 'static'`. When `FX: OFF`, `channel.switch` plays only the short mechanical `ka-chunk` (no stepped snow).
