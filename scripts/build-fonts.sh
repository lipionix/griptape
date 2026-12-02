#!/usr/bin/env bash
# Rebuilds the committed woff2 subsets in public/fonts/. Not part of the build.
# Needs Python fontTools + brotli (pip install fonttools brotli).
# Sources (SIL OFL 1.1): google/fonts ofl/geistmono/GeistMono[wght].ttf, ofl/handjet/Handjet[ELGR,ELSH,wght].ttf
# Usage: scripts/build-fonts.sh <GeistMono[wght].ttf> <Handjet[ELGR,ELSH,wght].ttf>
set -euo pipefail
GEIST="$1"; HANDJET="$2"; OUT="$(dirname "$0")/../public/fonts"
TMP="$(mktemp -d)"
# Latin, Latin-1, Cyrillic (Russian + Kazakh), punctuation, arrows, box/block elements and shapes used by the HUD.
UNI="U+0020-007E,U+00A0-00FF,U+0400-045F,U+0490-04FF,U+2010-2027,U+2030-203A,U+20B8,U+2116,U+2190-2193,U+2500-257F,U+2580-259F,U+25A0-25FF"
fonttools varLib.instancer "$GEIST" wght=400:700 -o "$TMP/geist.ttf"
fonttools varLib.instancer "$HANDJET" ELGR=1 ELSH=2 wght=400:800 -o "$TMP/handjet.ttf"
pyftsubset "$TMP/geist.ttf" --unicodes="$UNI" --layout-features='*' --flavor=woff2 --output-file="$OUT/geist-mono.woff2"
pyftsubset "$TMP/handjet.ttf" --unicodes="$UNI" --layout-features='*' --flavor=woff2 --output-file="$OUT/handjet.woff2"
ls -l "$OUT"
