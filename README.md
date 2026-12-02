# griptape

Personal site of Alexander Chernov in English, Kazakh and Russian: a static Astro build with one WebGL2 "broadcast terminal" field behind the content. Built with AI coding agents for KBTU TSIS #01.

Live: not deployed yet (hosting undecided).

## Run

    pnpm install
    pnpm dev          # http://localhost:4321
    pnpm verify       # types, i18n parity, docs, style, build, dist checks
    pnpm test:smoke   # one browser smoke file (system Chrome)

Requires Node 22.23.4 or newer and pnpm. Optional `SITE_URL` (see `.env.example`).

## Layout

    src/blocks/      content blocks ("channels"), one folder each
    src/i18n/        en.json (source), kk.json, ru.json
    src/gl/ src/lib/ WebGL field and shared runtime
    docs/            agent docs; start at AGENTS.md

## For agents

Read `AGENTS.md` first. Current status: `docs/state.md`. Next work: `docs/backlog.md`.

## License

MIT, see `LICENSE`. Fonts: SIL OFL 1.1, see `docs/credits.md`.
