# AI-use evidence summary

Full exact prompts, responses, and evaluation live in `submission/03_AI_Evidence.pdf`.

## Tools & models used
- **Antigravity** (agentic IDE/CLI), **Grok Build**, **Grok Bot**, **DeepSeek V4.1 Flash**, **GitHub Copilot**.
- Context engineering: `AGENTS.md` (feature map, hard rules, gates), `docs/architecture.md`, `docs/decisions.md` (80 ADRs), and automated verification (`pnpm verify`, `pnpm test:smoke`, `pnpm knip`).

## Six documented exchanges
1. **Planning**: Trilingual static Astro 7 architecture, 10-channel layout, single-rAF + single-WebGL2 boundaries, and `pnpm verify` gates (`d5f86cf`..`a8dbc27`).
2. **Implementation**: Horizontal channel reel, WebGL2 CRT field (`sim.ts`/`display.ts`), lazy Three.js 3D media shelves (`media3d/`), and procedural Web Audio (`client/sound/`).
3. **Testing**: Playwright smoke suite (5 tests, 390 px overflow, `#hash` preservation, static fallback) and `check:dist`/`check:i18n`/`check:style`/`check:arch` gates (`025bf64`..`4dbfffb`).
4. **Debugging**: Fixing friend-reported lag — offloading ambient/vinyl PCM synthesis to `synth.worker.ts`, eliminating mid-animation PBR shader recompiles and per-frame DOM reflows (`a308fd2`, `e698b8c`).
5. **Refactoring**: Dropping unused Tailwind CSS in favor of scoped `<style>` + `tokens.css` (`ab471f6`, D-21), splitting >300-line files (`T-16`), and removing unused export `crossfadeLoop` caught by `knip`.
6. **Agentic Review**: Full pre-release review against TSIS #01 requirements, security, accessibility, and maintainability.

## Agentic review verdicts
- **Accepted (3)**: (1) Offload PCM synthesis to Web Worker (`a308fd2`); (2) Native `dialog.showModal()` focus trap + localization for Breach Protocol (D-74); (3) Remove unused `crossfadeLoop` export in `src/client/sound/synth.ts` (`knip`).
- **Corrected (1)**: Channel click stamps initially implemented as 10 separate geometric icons (D-64); owner corrected to one unified expanding phosphor ring perturbed by each channel's field law (D-66, D-68).
- **Rejected (1)**: Adding `@astrojs/sitemap` and external audio libraries (Howler/Tone.js) — rejected to keep zero extra runtime deps and stay within the 42 kB gz non-3D JS budget (D-37, D-59, D-60).
