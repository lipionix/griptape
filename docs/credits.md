# Credits and licences

Project code: MIT (`LICENSE`). Every redistributed component is listed here in the same commit that adds it. Dev tools (Astro, TypeScript, Biome, knip, Playwright, `@astrojs/check`) are not redistributed: see `package.json`.

| Component | Source | Licence | Notes |
|---|---|---|---|
| Geist Mono | github.com/vercel/geist-font (via google/fonts `ofl/geistmono`) | SIL OFL 1.1 | subset `public/fonts/geist-mono.woff2`, licence `public/fonts/OFL-GeistMono.txt` |
| three.js | github.com/mrdoob/three.js (npm `three` 0.187.0) | MIT | lazy shelf chunk only (D-34); the minifier drops headers, so the licence ships as `public/licenses/three-MIT.txt` |
| Handjet | github.com/rosettatype/Handjet (via google/fonts `ofl/handjet`) | SIL OFL 1.1 | instanced ELGR=1 ELSH=2 wght 400-800, subset `public/fonts/handjet.woff2`, licence `public/fonts/OFL-Handjet.txt` |

## Fonts
- Rebuild subsets: `scripts/build-fonts.sh <GeistMono[wght].ttf> <Handjet[ELGR,ELSH,wght].ttf>` (needs `fonttools`, `brotli`).
- Ranges: Latin, Latin-1, Cyrillic incl. Kazakh, punctuation, arrows, box/block elements. Not covered: ▮ ▯ ▸ ₸ in Geist Mono.
- Subset files are Modified Versions under OFL; they keep the original names (no Reserved Font Name declared) and ship with the licence.

## Own work
Shaders, field, effects, layout: written for this project. The `hash`/value-noise in `src/gl/shaders.ts` is the common public-domain shader idiom. No code copied from reference sites.
