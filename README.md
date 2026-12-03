# griptape

Personal site of Alexander Chernov in English, Kazakh and Russian: a static Astro build with one WebGL2 "broadcast terminal" field behind the content. Built with AI coding agents for KBTU TSIS #01.

Live: not deployed yet (hosting undecided).

## Run

    pnpm install
    pnpm dev          # http://localhost:4321
    pnpm verify       # types, i18n parity, docs, style, build, dist checks
    pnpm test:smoke   # one browser smoke file (system Chrome)
    pnpm look         # screenshots into scratch/look (dev server must be running; docs/look.md)

Requires Node 22.23.4 or newer and pnpm. Optional `SITE_URL` (see `.env.example`).

## Layout

    src/blocks/      content blocks ("channels"), one folder each
    src/i18n/        en.json (source), kk.json, ru.json
    src/gl/ src/lib/ WebGL field and shared runtime
    docs/            agent docs; start at AGENTS.md

## Status

Built: i18n x3, hero, WebGL2 CRT field with intro, cursor, VCR channel-switch glitch, TV remote, VHS rewind, phosphor persistence, screen-off, opt-in sound, three.js media shelves + VCR deck (dev demo), photo pipeline (`pnpm media:add`). Waiting: owner content for the blocks, hosting, kk native check. Details: `docs/state.md`; next: `docs/backlog.md`; brief checklist: `docs/brief.md`.

## Stack and tools

Astro 7, TypeScript 6, plain CSS tokens, raw WebGL2, three.js (lazy shelves only), sharp (via Astro) for photos. Biome, knip, Playwright (system Chrome). Built with AI coding agents; rules in `AGENTS.md`, owner taste in `docs/owner.md`, decisions in `docs/decisions.md`.

## For agents

Read `AGENTS.md` first: session protocol, routing table, hard rules (no invented facts, no push/tag/deploy without the owner, verify before every commit).

## License

MIT, see `LICENSE`. Fonts: SIL OFL 1.1, see `docs/credits.md`.
