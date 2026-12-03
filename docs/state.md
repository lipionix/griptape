# State

Updated: 2026-12-03 (session: per-channel field hands). Overwrite this file each session; keep it under 40 lines.

## Done
- Scaffold: Astro 7, TS 6, pnpm, plain CSS + tokens (D-21). i18n en/kk/ru, `/` picker, trilingual 404, language links keep `#hash`.
- Hero through contact (B-01..B-07) are on the page. kk is a machine draft, not reviewed.
- Albums (M-04): hip-hop/rap, country, a little rock. Ten records. Shelf cap is 12 (D-44). No cover images. Layout is large square sleeves.
- Films (M-03): I Am Legend, Amour, The Grey, The Revenant. Titles are official per locale (D-45). No Kazakh release titles found, so kk uses the Russian ones. No posters. Wide tape row. The insert deck is gone (D-46).
- Books (M-05): The Martian, The Life of Arseniev, three Dostoevsky novels, Chekhov's stories (no year), The Long Walk. Kazakh titles only where a Kazakh edition name exists. No covers. Packed spines.
- Channels are a horizontal snap reel inside `main` (D-49). Document `scrollWidth` stays within the viewport. No per-channel clock or signal bars. No text plates (D-48).
- Language loads crossfade. FX off fades the CRT and the canvas. Channel jumps keep the VCR glitch (D-50).
- HUD shows pointer cell digits when FX is on, motion is allowed, and the pointer is fine (D-51). Hidden under 560 px.
- Quiet zones and the hero-name mask follow the reel scroll (D-52). Channel number, title and next link are quiet, so they stay readable on a bright field.
- Shelf tilt is quicker and slightly underdamped (D-47). Select stays calm.
- Each channel has a field hand (D-53): lamp, ruler, tune, radar, groove, head, page, lens, weather, lock. Off when the field is not animating. Stamps are square. Contact reticle says Open.
- Channel frame + HUD, block registry, field, motion, intro, remote, CRT idle, procedural sound (S-04..S-07 not started).
- Gates: `pnpm verify` + smoke. `pnpm look` into `scratch/look/` (D-43).

## In progress
- Nothing.

## Known issues
- fps only measured with software GL in headless Chrome.
- kk machine-drafted; `SITE_URL` unset.
- 3D stickers clip titles to 22 characters. The caption under the object keeps the full title.

## Next
1. S-04 sources + `pnpm audio:build`, then S-05 engine, S-06 events, S-07 mix. No VCR load/eject cues.
2. M-06 tune shelves at 390 px + lite tier; keyboard-only pass. Cover images only when he sends them.
3. Release: acceptance, `docs/release.md`, `docs/ai-evidence.md`, tag `v1.0.0` (owner go).
