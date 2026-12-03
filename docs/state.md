# State

Updated: 2026-12-03 (session: narrow HUD and contact). Overwrite this file each session; keep it under 40 lines.

## Done
- Scaffold: Astro 7, TS 6, pnpm, plain CSS + tokens (D-21). i18n en/kk/ru, `/` picker, trilingual 404, language links keep `#hash`.
- Hero through contact (B-01..B-07) are on the page. kk is a machine draft, not reviewed.
- Albums (M-04): hip-hop/rap, country, a little rock. Ten records. Shelf cap is 12 (D-44). No cover images.
- Films (M-03): I Am Legend, Amour, The Grey, The Revenant, plus the VCR. Titles are official per locale (D-45). No Kazakh release titles found, so kk uses the Russian ones. No posters.
- Books (M-05): The Martian, The Life of Arseniev, three Dostoevsky novels, Chekhov's stories (no year), The Long Walk. Kazakh titles only where a Kazakh edition name exists: Қылмыс пен жаза, Ағайынды Карамазовтар, Әңгімелер. No covers.
- Channel frame + HUD, block registry, field, motion, intro, remote, CRT idle, procedural sound (S-04..S-07 not started).
- Media renderer: shelf + lazy three.js `media3d` (W-07, D-34), VCR (W-06). Photo pipeline (D-36). OG when `SITE_URL` is set (P-01).
- Gates: `pnpm verify` + smoke. `pnpm look` into `scratch/look/` (D-43).
- Narrow HUD: channel menu stays on screen at 390 px. kk SND/FX labels are short. Brand reloads the locale home. Key 0 opens CH-10 (D-31). Contact values are the links. VCR hint matches Insert.

## In progress
- Nothing.

## Known issues
- fps only measured with software GL in headless Chrome.
- kk machine-drafted; `SITE_URL` unset.
- 3D stickers clip titles to 22 characters. The caption under the object keeps the full title.

## Next
1. S-04 sources + `pnpm audio:build`, then S-05 engine, S-06 events, S-07 mix.
2. M-06 tune shelves at 390 px + lite tier; keyboard-only pass. Cover images only when he sends them.
3. Release: acceptance, `docs/release.md`, `docs/ai-evidence.md`, tag `v1.0.0` (owner go).
