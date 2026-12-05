# Architecture

Static Astro site. One long page per locale (`/en/ /kk/ /ru/`), each block = a "channel". One global WebGL2 field behind the content.

## Module map
| Path | Owns |
|---|---|
| `src/pages/[locale]/index.astro` | the page: maps `blocks` into `Channel` |
| `src/pages/index.astro` | `/` picker: saved locale -> browser language -> `en` (no server redirect) |
| `src/pages/404.astro` | one trilingual 404 |
| `src/layouts/Base.astro` | `<html lang>`, meta, hreflang (when `SITE_URL`), fonts, skip link, canvas, `.crt`, boot script |
| `src/components/Channel.astro` | frame + HUD strips + `data-program` / `data-effect` per block |
| `src/components/Hud.astro` | top bar: channel menu, language links, FX toggle |
| `src/blocks/index.ts` | ordered registry; index = channel number |
| `src/blocks/<id>/` | `block.ts` (`defineBlock`) + `Block.astro` (body) |
| `src/i18n/` | `locales.ts` (the one locale list), `en.json` (source), `kk.json`, `ru.json`, `useT`, `MessageKey` type |
| `src/styles/tokens.css` | all design values (`:root` custom properties); `global.css` reset, base, field fallback, `.crt`, view transitions, helpers (`.brackets` `.dotfill` `.sr-only`) |
| `src/client/boot.ts` | client entry: prefs -> tier -> nav -> field -> effects; race-safe lazy sound start |
| `src/client/sound/synth.worker.ts` | dedicated Web Worker for off-main-thread ambient + CH-05 vinyl PCM synthesis (`synth-pool.ts`, `vinyl-render.ts`, `ambient.ts`) |
| `src/client/nav.ts` | active channel, view-transition jumps, language links keep `#hash` |
| `src/lib/` | `ticker` (only rAF), `tier`, `prefs` (storage allowlist), `tokens` (CSS -> GL), `pointer`, `program` |
| `src/gl/` | `screen.ts` (context, passes, governor), `measure.ts` (quiet zones, text mask), `core.ts` (compile, textures), `shaders.ts` |
| `src/effects/` | `types.ts` (Effect lifecycle), `loader.ts` (lazy, per block), `<name>/index.ts` |
| `scripts/` | `check-*.mjs` gates, `build-fonts.sh` |

## Dependency direction (enforced by `check:arch`)
Build side: `pages -> layouts/components -> blocks -> (i18n, lib/program)`. Browser side: `client -> effects/gl -> lib`. Never import upward.
| From | May import |
|---|---|
| `blocks/<id>/` | own folder, `blocks/types.ts`, `components/`, `i18n/`, `lib/program.ts`, `assets/<id>/`. Never another block |
| `components/` | `components/`, `blocks/index.ts`, `blocks/types.ts`, `i18n/`, `lib/program.ts` |
| `effects/<name>/` | own folder, `effects/types.ts`, `lib/`, `i18n/locales.ts`. Never blocks, components, gl, another effect |
| `client/` | `lib/`, `gl/`, `effects/loader.ts` + `types.ts`, `i18n/locales.ts` (no JSON) |
| `gl/` / `lib/` / `i18n/` | themselves (`gl` also `lib`; `lib` also `i18n/locales.ts`) |
- Shared code lives only in `lib/` (runtime), `components/` (markup), `i18n/` (text), `blocks/types.ts` (block contract). No `utils/`/`helpers/`: new top-level `src/` folders fail the gate.

## Flow
```mermaid
flowchart LR
  subgraph build[astro build]
    R[blocks/index.ts] --> P["pages/[locale]"]
    I[i18n/*.json] --> P
    T[tokens.css] --> CSS[global CSS]
    P --> C[Channel x N] --> H[static HTML per locale]
  end
  subgraph browser
    H --> B[client/boot.ts]
    B --> TI[lib/tier] --> S[gl/screen]
    B --> N[client/nav] -- active channel program --> S
    B --> L[effects/loader] --> E[effects/name]
    TK[lib/ticker: one rAF] --> S & E
    CSS -. tokens via getComputedStyle .-> S
  end
```

## Field pipeline (`src/gl/screen.ts`)
- Pass A, cell resolution: noise/scan/rain/rings by `FieldProgram` weights, the channel `hand` law (D-53), cursor lamp, square click stamps, name mask from `[data-mask]`, quiet caps from `[data-quiet]`, Bayer 8x8 dither to 5 levels. Persistence is the blue channel so a page flip does not latch.
- Pass B, screen (DPR <= 1.5): palette, LED gaps, fringe, bloom, scanlines, bend, vignette.
- Program change: uniforms damped (~500 ms). Resize and reel scroll update rects; static tier renders one frame on demand. Channels sit in a horizontal reel (`main#main` scrolls on x). The document itself does not scroll.
- Context loss -> `html[data-field=off]` -> CSS `.backdrop`.

## Tiers (`src/lib/tier.ts`)
| Tier | When | Field |
|---|---|---|
| static | FX off, reduced motion, no WebGL2, software GL, save-data | one frame or CSS backdrop |
| lite | coarse pointer, <= 4 GB, <= 4 cores | 30 fps, cell x1.5, 1 octave, no bloom/bend |
| full | otherwise | 60 fps cap, DPR 1.5, governor steps fps -> DPR -> bloom/bend |
`?tier=` overrides (smoke tests use `?tier=full` because headless Chrome is software GL).

## HTML state flags & custom events
- Flags: `html.js`, `html[data-fx=on|off]` (inline head script), `html[data-tier]`, `html[data-field=on|off]`.
- `window` `CustomEvent`s (decouple blocks/effects/client from lazy `client/sound/`): `tv:jump` (`{ ch }`), `tv:degauss`, `tv:egg` (`{ kind }`), `tv:shelf` (`{ kind, action, idx?, dir?, pan? }`), `tv:vinyl-request` / `tv:vinyl-play` (`{ idx?, play }`), `tv:vinyl-state` (`{ idx, pending? }`), `tv:scan` (`{ active, y? }`), `tv:viking` (`{ action, pan? }`), `tv:cyber` (`{ kind, param? }`), `lang:changed`, `field:preview`, `pixel:etch`, `hud:spike`.
