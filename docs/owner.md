# Owner taste and standing decisions

Alexander's preferences, from his answers (t6u, t25u-t29u). Ask before going against any of these. Why/when: `docs/decisions.md`.

## Taste
- Dark, square, pixel, grainy VHS / CRT. Heavy CRT is wanted; body text must still read.
- Dislikes: light themes, rounded corners or soft shapes, rounder Handjet dots, amber/green phosphor, theme dials.
- WOW over content density: the site is "for myself" first; effects may be bold if fallbacks stay complete.
- Main inspiration: arcmarumo (study only, own code; `docs/references/arcmarumo.md`).
- Palette: warm off-white pixels on near-black + one red `#ff3b1f`. Blue only as the 1 px RGB fringe and the one blue glitch frame (D-32).

## Logo and type
- Name logo: EN "ALEXANDER CHERNOV"; RU and KK "АЛЕКСАНДР ЧЕРНОВ". Same styling in every locale.
- One display font in all locales (Handjet, >= 32 px), body Geist Mono. No per-locale font swaps. JetBrains Mono rejected (no Kazakh).

## Accepted / rejected concepts
- Accepted: broadcast-terminal field with channels; intro once per session; arcmarumo channel-switch glitch with luminance/colour flashes, snow and blue frame (D-32, reduced motion off); single-key remote with FX OFF as the off switch (D-31); opt-in pure procedural retro/8-bit + CRT hardware sound (D-59, 37 cues, 0 audio files, quiet hover tick, activity-only bed, respect iOS silent switch); three.js shelves for films/albums/books (D-34) with real covers/posters (books in original language) and owner photos on hero/education/learning/projects with CRT/dither treatments (D-58).
- Rejected: the cassette-insert deck (shelf selection stays), the first procedural sound set ("feels wrong", t39u; diagnosis in `docs/specs/sound.md`), stock photos, light mode, rounded UI, rolling bar / aperture flicker, DOM barrel bend, glitch on every link, test proliferation.

## Working rules he set
- Hosting undecided: output must run on any static host (FTP, Vercel, Cloudflare Pages, VPS).
- Minimal tests: `pnpm verify` + one smoke file (cap 6).
- Push/tag/deploy only on his explicit go. Git identity never changes.
