# Requirements baseline

Stable IDs. Priority: M = must, S = should, C = could. Test: A = `pnpm verify`/`check:dist`, S = smoke, M = manual acceptance (`docs/testing.md`).

## Context, scope & risks
- **Audience**: KBTU Software Engineering faculty/TAs, peers, and prospective engineering collaborators/recruiters.
- **User goals**: Learn Alexander's background, subjects, projects, interests, and plans in EN/KK/RU on desktop or mobile; reach safe contact links without clutter.
- **Scope**: Static trilingual personal website (`/` picker, `/en/`, `/kk/`, `/ru/`, `/404.html`, `/sitemap.xml`) with 10 channels (`CH-01..10`), accessible static fallback, and optional CRT/3D/audio layer.
- **Constraints**: Zero paid hosting/domains/AI subscriptions; static files only (InfinityFree `htdocs/` + GitHub Pages); no third-party requests, cookies, or trackers; strict storage allowlist (`fx`, `locale`, `snd`).
- **Exclusions**: No user accounts/authentication, no backend database, no contact forms, no private IDs/address/phone/grades.
- **Risks**: Unreviewed machine-translated Kazakh; WebGL/3D frame drops on weak GPUs (mitigated by tiering, Web Worker audio, static fallback); accidental EXIF/secret leaks (mitigated by `check:media` and `check:dist`).

## Functional requirements
| ID | Requirement | Pri | Test |
|---|---|---|---|
| FR-01 | Home block with name and a language selector (EN/KK/RU) reachable from the first screen | M | S, M T-02 |
| FR-02 | Education block: KBTU, major, previous school | M | A (renders), M |
| FR-03 | Learning block: subjects / learning portfolio | M | A |
| FR-04 | Life block: hobbies, achievements, extracurricular | M | A |
| FR-05 | Projects block with safe links (external links open with `rel="noopener"`) | M | A, M T-04 |
| FR-06 | Future plans block | M | A |
| FR-07 | Contact block: `mailto:` link + professional links + short privacy statement; no forms | M | M T-05 |
| FR-08 | Language switching from every block keeps the current position (hash) | M | S, M T-02 |
| FR-09 | Navigation to every block by pointer and keyboard; current block indicated | M | M T-01 |
| FR-10 | Landing at `/` chooses a locale (saved choice, then browser language, else EN) | S | M T-09 |
| FR-11 | Branded 404 page in the three languages | S | A, M T-09 |
| FR-12 | Animated field background, intro once per session, custom cursor (full tier) | S | S, M |
| FR-13 | `FX: ON/OFF` control disables motion and overlays and is remembered | S | S, M T-07 |

## Non-functional requirements
| ID | Requirement | Pri | Test |
|---|---|---|---|
| NFR-01 | All essential content, nav labels, buttons, page titles and metadata exist in en, kk, ru (key parity) | M | A |
| NFR-02 | Responsive from 360 px to 1920 px, no horizontal overflow, tap targets >= 44 px | M | S, M T-03 |
| NFR-03 | Accessibility: keyboard operable, visible focus, landmarks, alt text, contrast >= 4.5:1 (also under CRT overlay), `lang` set, UTF-8, WCAG 2.3.1 no flashing except the owner-accepted channel glitch (D-32, off with reduced motion) | M | A, M T-06 |
| NFR-04 | Reduced motion / FX off / no WebGL / no JS: content complete and readable | M | S, M T-07, T-09 |
| NFR-05 | Served over HTTPS as static files on a static host; no server features required | M | M T-10 |
| NFR-06 | Privacy and security: no private identifiers, address, phone, grades; no third-party requests, cookies or trackers; storage limited to the allowlist; no secrets in repo | M | A, M T-11, T-12 |
| NFR-07 | Performance: first-view JS <= 42 kB gz, fonts <= 120 kB, Lighthouse mobile >= 90 target, interaction stays smooth on a mid laptop | S | A, M T-14 |
| NFR-08 | Kazakh letters render correctly (ә ғ қ ң ө ұ ү һ і) on the deployed site | M | M T-10 |
| NFR-09 | Maintainability: new block = one folder + one registry line + three i18n keys; repo has README, AGENTS.md, docs; versions tagged | M | A |
| NFR-10 | Works in current Chrome, Firefox, Safari (iOS), Edge; unsupported features degrade progressively | S | M T-08 |

## User stories (Given / When / Then)
- **US-01 (visitor, language)** Given I open the site on a Russian-language browser, When the page loads, Then I see `/ru/` content and a visible switch to EN and KK. (AC-01a landing choice; AC-01b switcher on first screen)
- **US-02 (visitor, switching)** Given I am reading the Projects block in EN, When I switch to KK, Then I land on the same block in Kazakh with correct letters. (AC-02)
- **US-03 (committee member, scanning)** Given I want the education facts, When I use the navigation, Then I reach the Education block in at most two interactions and can read it without any effect. (AC-03)
- **US-04 (keyboard user)** Given I only use the keyboard, When I tab through the page, Then every control is reachable with a visible focus ring and I can skip the intro and the effects. (AC-04)
- **US-05 (sensitive user)** Given my system prefers reduced motion or I press FX: OFF, When the page is shown, Then no motion, flicker or overlay appears and all content remains. (AC-05)
- **US-06 (mobile visitor)** Given a 390 px-wide phone, When I scroll the page, Then nothing overflows horizontally and I can reach every block and the contact link. (AC-06)
- **US-07 (contact)** Given I want to reach Alexander, When I use the contact block, Then I get an email link and a short statement of what personal data the site collects (none). (AC-07)
- **US-08 (owner/agent maintainer)** Given a new content block is needed, When an agent follows AGENTS.md, Then the block appears in all three languages and `pnpm verify` passes. (AC-08)

## Backlog and iterations (brief: >= 2 iterations)
- **Iteration 1 (2026-12-03)**: Scope, FR-01..13, NFR-01..10, US-01..08, Astro 7 static trilingual architecture, 10 channels, tokens/design law, `pnpm verify` + Playwright smoke gates, WebGL2 CRT field, 3D media shelves, and procedural Web Audio.
- **Iteration 2 (2026-12-04 to 2026-12-05)**: Channel-switch 380 ms CRT lock, 3D shelf raycasting & 180-deg book spread, vinyl turntable player, Web Worker audio offload, AMD iGPU 60 fps + Lighthouse 95/100/100/100 pass, subpath deploy + InfinityFree build, agentic review, and `v1.0.0` release.
