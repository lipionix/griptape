# Brief traceability (KBTU TSIS #01)

Deadline: 2026-12-06 23:59 Asia/Almaty. Tick a row only when its evidence exists. Owner facts only; no invented content.

## Deliverables
| # | Requirement | Evidence / where | Status |
|---|---|---|---|
| D1 | Site in KK, RU, EN incl. titles, meta, alt, 404 | `src/i18n/*.json`, `check:i18n` parity | built (kk not native-checked) |
| D2 | Content blocks: home, education, learning, life, projects, plans, contact | `docs/backlog.md` B-01..B-07 | all seven channels are on the page; previous school still TODO(owner); kk not native-checked |
| D3 | README + AGENTS.md (agent handoff) | `README.md`, `AGENTS.md`, `docs/` | built |
| D4 | Tagged release `v1.0.0` | `docs/git.md`, `CHANGELOG.md` | not yet (owner approves tags) |
| D5 | Deployed over HTTPS on a static host | `docs/deploy.md`, `SITE_URL` | hosting undecided |
| D6 | No private identifiers, address, phone or grades | `AGENTS.md` content rules, review at release | ongoing |
| D7 | AI-use evidence (tools, prompts, what agents did) | compile at the end into `docs/ai-evidence.md` from git log, `docs/decisions.md` | at release |
| D8 | >= 12 executed tests + one test by another person | `docs/testing.md` release acceptance -> `docs/release.md` | at release |
| D9 | Requirements: >= 8 FR, >= 6 NFR, >= 6 user stories, >= 2 iterations | `docs/requirements.md` | baseline written; iteration dates at release |

## Requirement ids (short)
- FR-01 home + language selector on the first screen; FR-02..07 the content blocks (D2); FR-08 language switch keeps `#hash`; FR-09 keyboard + pointer nav with current block; FR-10 `/` picks locale; FR-11 trilingual 404; FR-12 field, intro, cursor; FR-13 FX toggle remembered.
- NFR: key parity; 360-1920 px, no overflow, 44 px targets; WCAG AA (focus, landmarks, alt, contrast 4.5:1, `lang`, UTF-8); reduced motion / FX off / no WebGL / no JS readable; HTTPS static; privacy (no third-party requests, storage allowlist, no secrets); first-screen JS <= 40 kB gz, fonts <= 120 kB; Kazakh letters render; maintainability; current Chrome/Firefox/Safari/Edge.

## Open questions for the owner
1. Previous school (still TODO(owner)); photos and media lists for M-03..M-05. Channel copy for the seven blocks has arrived.
2. kk native-speaker check (who, when); until then kk stays machine-drafted.
3. Hosting choice and `SITE_URL` (enables canonical, hreflang, og:image, JSON-LD, P-02 sitemap).
4. Human tester for the release acceptance run (name, date).
5. Approval to tag `v1.0.0` and deploy.

## Anti-jobs (never, even if it looks helpful)
- Invent facts (schools, grades, dates, awards, projects, quotes) or fill gaps with plausible text: use `TODO(owner)`.
- Push, tag, deploy or upload without the owner's explicit go for that action.
- Copy proprietary code or assets from reference sites (arcmarumo included): study, then write our own.
- Publish private identifiers, address, phone, grades, EXIF/GPS in photos.
- Add a dependency without an ADR row in `docs/decisions.md`.
