# griptape

Personal site of Alexander Chernov in English, Kazakh and Russian: a static Astro build with one WebGL2 CRT "broadcast terminal" field, lazy three.js 3D media shelves, and a procedural 8-bit/CRT Web Audio engine. Built with AI coding agents for KBTU TSIS #01.

Deploy target: GitHub Pages (`BASE_PATH` / subpath supported via `.github/workflows/deploy.yml`).

## Run

    pnpm install
    pnpm dev          # http://localhost:4321
    pnpm verify       # types, lint, i18n, docs, style, arch, media, silent build, dist checks
    pnpm test:smoke   # Playwright smoke suite (system Chrome)
    pnpm look         # screenshots into scratch/look (dev server running; docs/look.md)

Requires Node >= 22.23.4 and pnpm. Optional `SITE_URL` / `BASE_PATH` (see `.env.example`).

## Layout

    src/blocks/       10 channels (hero..contact), one folder each
    src/i18n/         en.json (source), kk.json, ru.json
    src/gl/ src/lib/  WebGL2 field and shared runtime
    src/client/       runtime, HUD, cursor, procedural sound, easter eggs
    src/effects/      lazy effects (three.js shelves, 8-bit Viking, scramble)
    docs/             project & agent docs; start at AGENTS.md

## Stack

Astro 7, TypeScript 6, plain CSS tokens, raw WebGL2, `three` (lazy shelves only), `sharp` (via Astro) for media. Biome, knip, Playwright (system Chrome). Rules and feature map live in `AGENTS.md`; decisions in `docs/decisions.md`.

## License

MIT, see `LICENSE`. Fonts (SIL OFL 1.1) and third-party notices: `docs/credits.md`.
