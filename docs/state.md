# State

Updated: 2026-12-03 (session: content blocks). Overwrite this file each session; keep it under 40 lines.

## Done
- Scaffold: Astro 7, TS 6, pnpm, plain CSS + tokens (D-21). i18n en/kk/ru, `/` picker, trilingual 404, language links keep `#hash`.
- Hero (B-07): name logo plus who he is, Almaty / KBTU, `meta.description`. kk is a machine draft, not reviewed.
- Education (B-01): KBTU bachelor's in Computer Engineering and Software, admitted in the 2024–2025 academic year. No street, campus, or computed study year. Previous school is still `TODO(owner)`.
- Learning (B-02): self-study next to the degree. DevOps, SRE, platform engineering, cloud engineering, Linux system administration. Interests, not job titles. No links, tools, certificates, or levels.
- Life (B-03): biology, neuroscience, psychology; a little Spanish; words in Anki. Interests, not a degree or research post. No links, years, awards, or clubs.
- Projects (B-04): Omarchy Word Capture, a plugin for Omarchy (a Linux distribution) that lets you write a word down quickly. One GitHub link. No year, screenshot, stars, or claim that it is finished.
- Future (B-05): a move to a Scandinavian country, probably Norway; overcast weather, calm people, introvert; a good person with a good, loving family. Not a career plan. No job, university, date, visa, or city.
- Contact (B-06): email, GitHub, Telegram. Privacy note: no forms, analytics, or third-party requests; storage is language, FX, sound, and intro-seen. No phone or address.
- Content blocks B-01..B-07 are done except the previous-school placeholder inside education.
- Channel frame + HUD, block registry, `pnpm new:block`. Field: one WebGL2 canvas, ticker, tiers, governor, quiet zones, name echo, context-loss fallback, phosphor (W-03), VHS rewind (W-02).
- Motion: intro (F-01), reticle (F-02, D-42), link print + h2 lock-in (F-03/F-04), channel-switch glitch (D-30, D-32), shelf caption glitch, TV remote + OSD (W-01, D-31), CRT screen-off after 60 s idle (W-04, D-41), arcmarumo timings (D-35).
- Sound: opt-in procedural WebAudio, SND toggle (W-05, D-33). Redesign accepted (D-37, option B); S-04..S-07 not started.
- Media: shelf + lazy three.js `media3d` (W-07, D-34), VCR (W-06); demo `/demo/media/`. Photo pipeline (`docs/media.md`, D-36). OG + meta + JSON-LD when `SITE_URL` is set (P-01).
- Handoff docs. F-08/D-39 footer backing. D-38/F-07 NBSP policy. Gates: `pnpm verify` + smoke. `pnpm look` into `scratch/look/` (D-43).

## In progress
- Education previous-school item is still `TODO(owner): name, city, years`.

## Known issues
- fps only measured with software GL in headless Chrome.
- Previous school `TODO(owner)`; kk machine-drafted; `SITE_URL` unset.
- Shelves M-03..M-05 are not done.

## Next
1. S-04 sources + `pnpm audio:build`, then S-05 engine, S-06 events, S-07 mix.
2. M-03..M-06 shelves when he sends lists; tune 390 px + lite tier.
3. Release: acceptance, `docs/release.md`, `docs/ai-evidence.md`, tag `v1.0.0` (owner go).
