# Changelog

All notable user-visible changes. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), versions: SemVer (`docs/git.md`).

## [1.0.0] - 2026-12-05

### Added
- P-03 WebGL lens on CH-08 project images (`projects/Block.astro`, `src/gl/hand.ts`, `src/gl/sim.ts`): `[data-lens]` anchors the shared field's idle gravitational lens to the project image and intensifies the Einstein ring, concentric reticle, and CRT frame highlight on hover.
- Reworked 8-node themed secrets hunt (`src/client/eggs.ts`, `secret-ui.ts`, `service.ts`, `tty.ts`, `pong.ts`, `src/styles/secrets.css`): replaced repetitive multi-click triggers with channel-linked mechanics (`CH-03` WAVE 02/05/03 sync, `CH-04` 5-card deck inspection, `CH-05` 3-vinyl spin, `CH-08` live text-selection/tty1 word capture, `CH-09` Viking 3-bounce ricochet unlocking an 8-bit red crown, `CH-10` Breach Protocol, `TTY1` vim `:q!` trap, `CH-00` DOM/ticker CRT Pong), accessible via the `00` HUD channel menu on desktop and mobile, with unlockable session modifiers (`CROWN`, `LOW-G`, `KIROSHI+`, `OVERDRIVE`) and lazy-loaded chunks.
- CH-09 Viking hard-throw 8-bit explosion easter egg (`src/effects/viking/explode.ts`, `viking.explode` procedural cue, D-79): slamming the Viking hard into the arena walls, ceiling or floor bursts him into stepped 8-bit pixel debris with a single-beat square flash, stepped arena shake, CRT field glitch, HUD signal spike, and clean respawn after 1.6 s.
- CH-07 Books now opens into a flat 180° two-page 3D spread rendered at crisp 1:1 resolution with high-contrast literary quotes printed directly onto the 3D book page textures in `en`, `kk`, and `ru` (`bookpages.ts`, click left/right page to flip quotes with a 3D turning leaf), updated edition covers for all 7 books, bookmark ribbons removed, and book thickness scaled proportionally to each book's real page count (`pages` in `src/blocks/books/data.ts`).
- CH-05 Albums vinyl turntable player (`src/client/sound/tracks.ts`, `vinyl.ts`, `TrackBtn.astro`, D-76): clicking a focused vinyl record (when it slides out to spin) or its track button plays a minimalist procedural 8-bit loop for that album with 33 RPM spin-up/wind-down pitch & lowpass sweeps while smoothly muting and restoring the background ambient loop.
- Subpath deployment (`BASE_PATH` / `SITE_URL` pathname) and GitHub Actions workflow (`.github/workflows/deploy.yml`) for GitHub Pages project hosting (D-73).

### Changed
- P-04 / F-06 performance & Lighthouse mobile pass (95 Perf / 100 A11y / 100 BP / 100 SEO; locked 60 fps at 1080p on AMD Radeon RADV RENOIR iGPU): inlined CSS (`astro.config.ts`), removed boot DOM probe reflow in `tokens.ts`, eliminated the throwaway `probeGl()` WebGL2 context (`tier.ts`, `gl/core.ts`, `screen.ts`), added `content-visibility: auto` on off-screen channels (`Channel.astro`), staggered post-paint boot work (`boot.ts`), and hardened `governor.ts` against tab-switch wake stalls.
- M-06 3D media shelves tuned for 390 px, `lite` tier (20 fps cap, coarser offscreen pixelation, 1× hi-res book DPR, narrower cover prewarm), and keyboard-only use (visible `.stage:focus-visible` ring, `Home`/`End` jumps, and `ArrowLeft`/`ArrowRight` page flips on open books).
- T-16 split `media3d/input.ts` (`state.ts`) and `client/cursor.ts` (`cursor-fx.ts`) well below the 300-line architecture ceiling.
- Performance overhaul across audio, 3D shelves, WebGL2 field, and HUD runtime: moved ambient and CH-05 vinyl PCM synthesis off the main thread into a dedicated Web Worker (`synth.worker.ts`, `synth-pool.ts`) with inverted note-span synthesis at 22.05 kHz (eliminating the 625 ms sound-start freeze and CH-05 track-switch frame drops); removed dead 30 Hz `--snd` `:root` style invalidation in `live.ts` and cached `readout.ts` DOM/clock updates; fixed mid-animation PBR shader recompiles (`models.ts`), per-frame `getBoundingClientRect()` polling (`media3d/index.ts`), and unnecessary `hiTarget` reallocations (`scene.ts`) on 3D shelves; eliminated per-frame quiet-rect allocations in `screen.ts`/`measure.ts` and forced jump reflow in `nav.ts`.
- 3D media shelves redesigned with full-width ~2–3× larger unclipped models, true 3D raycast click-to-select, stronger silhouette rim lighting, and a compact fixed-height bottom deck (`Title`, creator, note, `01/N`, `‹ [ action ] ›`) with no competing item lists (D-75): CH-05 Music pairs a left-aligned borderless 5-artist strip with a wide 5-vinyl Cover Flow fan (`shelf:select` / `shelf:play`, auto-stop on channel leave); CH-06 Films uses a wide VHS pull-forward rack; CH-07 Books displays all 7 books in a wide 3/4 showcase shelf with zero edge slivers.
- Breach Protocol now traps keyboard focus, returns it to its trigger when closed, and displays localized game text in English, Kazakh and Russian (D-74).
- Channel switching rebuilt for zero-lag 60 fps responsiveness (D-71): replaced the 900 ms View Transition + SVG snow + hue-rotate filter chain with a 380 ms interruptible directional CRT lock (3 crisp ~38 ms micro-glitch beats into an `--ease-out` vertical-hold settle), compositor-only blue sync flash + sweeping phosphor bar, synchronized GPU field tear/static (`screen.tune()`), scroll-velocity reset (no false post-jump rewind slip), deferred mask rasterization, and synchronous active-channel updates without double-fading.
- Breach Protocol now shows the native pointer over its modal, with clickable cursors on enabled controls (D-70).
- CH-09 Viking reactions now use stepped 8-bit sprite poses instead of smooth limb animation, while drag-follow stays immediate; he pedals, snaps through quarter-turn tumbles, and crouches/recoils on impacts. Cancelled pointer gestures no longer fling him, and held keys do not retrigger hops (D-69, D-72).
- Top-right OSD notifications (channel jumps and easter-egg `[X/10]` readouts) now sit on an opaque `--color-bg` CRT plate with a `1px` hairline border, `2px` `--color-signal` right accent bar, `--text-h2` display scale, stepped top countdown bar, mobile width clamping, and a longer `--dur-osd-egg` (`2800ms`) hold with a `--color-signal` `[X/10]` badge for easter eggs.
- Click stamps got a wavefront polish: eased expansion (fast launch, slow tail), soft-profiled `stampWave()` (crisp leading edge + Bayer8-feathered wake that thins as it travels), a fainter trailing harmonic echo on every channel, luminance coupled to local background phosphor, smooth CH-08 origin launch, and a 1–2 cell impact core (~0.12 s) (D-68).
- Books (CH-07) click feedback is now the same outward stippled stamp ring as every other channel; the fixed-radius iris loupe that faded in place (and read as an inward pulse) is gone (D-67).
- Field click stamps are one expanding ring per channel, distorted by that hand's own law rather than a geometric icon: noise ripple on Home, graduation ticks on Education, square bus wave on Learning, sonar lobes on Life, micro-grooves on Music, telecine jitter on Films, stipple on Books, gravitational pull on Projects, wind swirl on Future, Lissajous lobes on Contact (D-66).

### Added
- Page-opening CRT boot (F-01, D-63): black screen on first paint, a 1 px raster line opens to a full frame, then the field, chrome and text arrive; plays on every load and is skipped with reduced motion, static tier, FX OFF, `#hash` or `?intro=0`. With SND on and audio already allowed, a new `tv.boot` cue (relay click, HV fizz, hum swell) runs with it.
- Authentic Cyberpunk 2077 interactive suite & 10-node UI secret hunt (`[X/10]` OSD tracker, D-61): WebGL Relic Malfunction & Blackwall Pulse shaders (`display.ts`, `tape.ts`), Kiroshi Optics hold-to-scan telemetry (`cursor.ts`, `kiroshi.ts`), lazy-loaded Breach Protocol 4×4 hex mini-game (`breach.ts`, `breach.css`), CH-10 Contact holocall voice-wave indicator, 5 procedural Cyberpunk SFX + 4 Viking SFX, seamless 16 s procedural lofi retro ambient background loop (`ambient.ts`), and 10 discoverable UI triggers with hover breadcrumbs across HUD, portrait, Arch, Viking, Contact privacy box, and footer.
- `sitemap.xml` for the three locale pages with `xhtml:link` alternates (`src/pages/sitemap.xml.ts`), emitted once `SITE_URL` is set.
- Pure procedural retro/8-bit + CRT hardware Web Audio sound system (`src/client/sound/`, D-59): 49 cues across HUD, channels, 3D shelves, bespoke channel widgets, Linux/IT easter eggs, and live rewind/scan/activity-only room bed, with CRT speaker shaper, `-3 dBFS` limiter, round-robin micro-variation, spatial micro-pan, and zero audio files.
- Miniature 8-bit pixel-art Viking with 2D drag/throw/gravity/bounce physics and autonomous horizon patrol in CH-09 Future (`src/blocks/future/Viking.astro`, `src/effects/viking/index.ts`), with a calm static fallback in `?tier=static` / `FX: OFF` / reduced motion.
- Owner photos and screenshots with cohesive CRT/dither filters (`Figure.astro`, `.crt-frame`): portrait in Hero, KBTU facade in Education, Omarchy fastfetch monitor in Learning, and Word Capture screenshot in Projects.
- Official album covers, film posters, and original-language book covers rendered onto the 3D vinyl sleeves, VHS stickers, and book covers (`textures.ts`, `canvas.ts`) plus static fallback cards (`MediaShelf.astro`).
- Context-aware cursor reticle with 3-echo phosphor trail, 3D-shelf drag brackets, etch-target blink, and hold-to-scan oscilloscope crosshair (`src/client/cursor.ts`, `src/styles/fx.css`).
- Real CRT degauss coil wave in the WebGL display shader (`display.ts`, triggered by session clock, background double-click, and easter eggs), live 6-bar HUD signal meter (`Hud.astro`, `readout.ts`), and stepped row scanline sweeps.
- Subtle Linux/IT easter eggs (`src/client/eggs.ts`): DevTools `uname` note, HTML `<head>` comment, typed commands (`:q!`, `wq`, `arch`, `btw`, `sudo`, `ping`, `uptime`, `rmrf`, Konami), HUD brand dot triple-click, and footer `/dev/null` click.
- Fixed bottom `01..10` channel tuner rail alongside the site notice; Hero channel directory matrix with live WebGL field preview and Almaty clock.
- Two-column 3D inspection bay on the media shelves with drag-to-orbit inspection and close button.
- Bespoke layouts and interactions for every non-media channel: vernier timeline (Education), 5-band tuner rack (Learning), CRT Anki 3-card deck with stepped wipe (Life), Omarchy monograph + capture aperture (Projects), overcast horizon (Future), and signal-lock contact patch panel with copy buttons and rewind trigger (Contact).
- Each channel moves the pixel field in its own way: 2D wave wake on Hero, vernier oscilloscope, logic-analyzer bus, topographic contour radar, LP bowtie grooves, 35mm sprockets + VCR head, ledger + halftone iris, blueprint grid + gravitational lens, Nordic wind streamlines, and Lissajous-to-phase-lock on Contact.

### Fixed
- CH-05 Albums: clicking the focused 3D vinyl record (or the spin button) now boots sound and starts playback immediately; switching albums while playing automatically crossfades to the new album's track while keeping the record spinning; fixed bottom-border clipping on `.track-btn` and sized it compactly to its label (`MediaDeck.astro`, `TrackBtn.astro`, `media3d/input.ts`, `shelf.ts`).
- CH-06 Films: 3D VHS cassette labels now live-update on in-place `lang:changed` locale switches with localized titles and director names (`films/data.ts`, `media3d/index.ts`) and wrapped, better-spaced `512×160` monospace typography while preserving the original retro Bayer-dithered cassette and poster look (`textures.ts`, `canvas.ts`).
- CH-08 Projects: removed `display: inline-block` from `.title [data-mask]` so the hover reticle brackets tightly wrap "Omarchy Word Capture ↗" without clipping line 1 or pushing `↗` onto a third line (`projects/Block.astro`).
- CH-09 Future: switched Viking CSS keyframes to `steps(1, end)` with alternating 8-bit leg kicks, axe/shield flail, and discrete 15° drag lean while keeping smooth 1:1 cursor drag and physics movement (`Viking.astro`, `viking/index.ts`, `motion.ts`, D-79).
- Eliminated the flash of flat 2D fallback cards while 3D shelves load (`Base.astro`, `MediaCards.astro`, `MediaShelf.astro`): `.cards` now renders only in no-JS, `FX: OFF`, `static` tier, or runtime WebGL fallback (`data-fallback`), while 3D-capable sessions show a monochrome CRT `[Syncing signal...]` stage placeholder until the first 3D frame is painted.
- Synchronized the 3D shelf canvas (`.shelf3d`) with CRT channel-switch transitions (`vcr.css` `ch-tune`) and added a synchronous `tv:jump` flush/hide in `src/effects/media3d/index.ts`, eliminating 1–2 frame stale-canvas bleed-through during rapid channel switching.
- Moved channel corner brackets (`.brackets`) from the scrollable `.channel` container to `.col` so they always frame full content height instead of cutting across the bottom deck on scrollable channels, and tuned `--stage-wide-h` (`48vh`) so CH-05 Music fits a 900 px desktop viewport without vertical overflow.
- CH-05 vinyl rendering yields in short slices instead of freezing interactions; switching keeps the current track playing until the next is ready, then crossfades independent voices. Rapid play/stop and SND toggles discard stale async requests (D-77).
- Non-breaking spaces keep articles, prepositions, conjunctions and `bit by bit` with the next word in en/ru prose, so no line at 390 or 1440 px ends in a dangling function word.
- Eliminated hover and click layout jumps sitewide across all locales: pixel-etch (`src/client/etch.ts`) and HUD scramble (`src/effects/scramble/index.ts`) now render via a `::after` overlay (`[data-etch-live]`) with exact line-break preservation and width-matched glyphs without mutating `textContent`; locked Handjet weight/bar geometry in Learning, reserved border space on HUD language tabs, and fixed button min-width on Contact copy buttons.

### Changed
- Updated CH-05 Music (`albums`) heading, lead description, and labels across `en`/`kk`/`ru` to clearly frame the section as favorite artists and their favorite albums rather than a music player.
- Instant in-place language switching (`src/client/lang.ts`): prefetches sibling locales and morphs text/attributes in ~2ms without reloading the page or restarting WebGL.
- Click-origin visual feedback (`src/client/clickfx.ts`) with directional micro-recoil and exact-point square CRT burst, plus upgraded Omarchy-style pixel text effects (`src/client/etch.ts`) reacting to click coordinates and hover.
- Deep rendering optimization: replaced full-screen animated SVG `feTurbulence` grain with 1-line GPU shader grain in `display.ts`, rendered `.shelf3d` at native `1/pixel` backing resolution (9x less post work) and hid it off-shelf, scoped `readQuiet()` to the active channel, and capped 3D shelves at 30 fps.
- Mouse wheel over 3D shelves (Music, Films, Books) now smoothly cycles models; fixed system grab cursor override, suppressed white focus border seam during arrow channel transitions, animated the Anki card visualizer and removed the Pulse button in Life, fixed Music `NEXT` clearance above the bottom bar, and retitled Books to "Favorite books".
- Music block now separates genres and interactive artist buttons (`Eminem`, `J. Cole`, `NF`, `Logic`, `HARDY`) above the 3D vinyl carousel.
- Life block upgraded with animated pixel visualizers (synapse matrix, acoustic bars, Anki card stack) and `[Pulse]` trigger.
- Book authors localized per language (`Fyodor Dostoevsky`, `Ivan Bunin`, `Anton Chekhov` in English).
- Meaningful channel headings across all blocks, slightly fuller copy, `// i use arch btw` easter egg in Learning and Projects, and near-instant prefetched language switching with a crisp CRT shutter-wipe transition.
- Performance pass: 9-tap bloom at dpr 1 on the pixelated field, debounced `[data-mask]` rasterisation, shrunk `.crt::after` grain layer (`contain: strict`), cached target/shelf rects in `cursor.ts` and `media3d` (zero per-frame layout reflows), and 45 fps cap on 3D shelves.
- Added Omarchy-style radial block-character click etch on Handjet display titles, hold-to-charge double-square phosphor shockwaves, velocity squash-stretch cursor reticle with red target brackets, staggered channel entrance animations, and HUD channel decode transitions.
- Rescued and upgraded 3D shelf models (VHS, vinyl, books) with studio softbox reflections, calibrated dithering, varied book dimensions, procedural constructivist sleeves, grooved vinyl discs, and scroll/HUD scissor clipping.
- Channels now fill the full viewport height (`auto 1fr auto`) so the next-channel strip anchors cleanly at the bottom.

### Removed
- Idle screen-off: the CRT no longer collapses to a line after 60 s without input, so there is no power-off/power-on transition and no `power.off`/`power.on` sound. The opening intro power-on stays; enabling SND still plays its confirmation chime (`sound.on`).
- Albums channel: hip-hop and rap, country, and a little rock, with ten records.
- Films channel: four films. No posters.
- Books channel: hard science fiction, Russian classics, and the books he named. No covers.
- Contact channel with email, GitHub, Telegram, and a privacy note.
- Future channel: a move to a Scandinavian country, probably Norway, and the family he wants.
- Projects channel with Omarchy Word Capture.
- Life channel lists biology, neuroscience, psychology, a little Spanish, and Anki.
- Learning channel lists DevOps, SRE, platform, cloud, and Linux system administration.
- Education channel: KBTU bachelor's, the 2024–2025 admission year, and general education school No. 121 in Almaty (11 grades, 2013–2024).
- Home channel now says who he is, plus Almaty / KBTU, and the page description is filled in.
- Site in English, Kazakh and Russian with a language switcher that keeps your place.
- Hero channel with the name logo in Handjet.
- Animated pixel field with a CRT look, a visual effects (FX) toggle and a static mode for reduced motion.
- Trilingual 404 page.

### Fixed
- Eliminated hover and click layout jumps sitewide across all locales: pixel-etch (`src/client/etch.ts`) and HUD scramble (`src/effects/scramble/index.ts`) now render via a `::after` overlay (`[data-etch-live]`) with exact line-break preservation and width-matched glyphs without mutating `textContent`; locked Handjet weight/bar geometry in Learning, reserved border space on HUD language tabs, and fixed button min-width on Contact copy buttons.

### Changed
- Channels sit side by side. A vertical wheel, the channel menu and the number keys move between them. Tall text still scrolls inside its own channel.
- Films, albums and books no longer share one grid. Tapes sit in a wide row, records are large squares, books are packed spines. The objects follow the pointer faster.
- The cassette slot is gone. Choosing a film still opens its note.
- The running clock and the signal bars are gone from each channel. The black plates behind "next channel" and the footer note are gone.
- Switching language fades. Turning effects off fades the screen instead of cutting it. The channel-change glitch stays on channel changes only.
- The top bar shows the pointer position in screen cells when effects are on.
- Channel titles and the next link stay readable on a bright field. The hero name no longer stays burned into later channels.
- The channel menu stays inside the screen on a phone. Kazakh effect and sound labels are short enough to fit the header.
- Contact links are the address, the GitHub path and the Telegram handle. The words above them are labels.
- The VCR hint says to choose a film, then press Insert. Opening a film brings that Insert button into view.
- A disabled Eject label stays readable. Visited links keep the same colour.
- The brand mark reloads the home page. The 404 home links no longer split mid-phrase.
- Key 0 opens the contact channel. Keys 1–9 are unchanged.
- Film and book shelves show the official title in each language. Kazakh uses the Russian title when there is no Kazakh edition.
- Learning channel lists the subjects only. The line above them says he is studying them, not doing the jobs.
- Life no longer says he reads biology, neuroscience and psychology on the side. He said he likes them.
- CRT screen stays on when you leave the tab and powers off only after 60 seconds without input.
- Cursor reticle gets a subtle magnetic pull toward nearby interactive elements without moving the real pointer.
- The frame around a hovered link or button follows that element's box.
- Shelf caption glitch plays when the pointer is on the card, not only on the title text.
- Footer notice and channel links use tight DOM-backed text labels; `Back to top` gets a bracketed intro lock-in while the animated field stays visible around them.
