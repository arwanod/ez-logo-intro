#!/usr/bin/env bash
# Raster logo (PNG/JPG) → single-color SVG, as a fallback when no vector file exists.
#   bash scripts/vectorize.sh logo.png [threshold%=50] [color=#000000]
# Needs: potrace + ImageMagick (convert/magick).
#   macOS:  brew install potrace imagemagick
#   Ubuntu: sudo apt install potrace imagemagick
#   Windows: use WSL, or trace in Illustrator/Inkscape and export SVG.
# Multi-color logos: trace each color separately in Illustrator/Inkscape instead —
# a single-color trace loses color separation.
set -euo pipefail
IN="${1:?Usage / Cara pakai: bash scripts/vectorize.sh logo.png [threshold%] [#color]}"
TH="${2:-50}"
COLOR="${3:-#000000}"
OUT="${IN%.*}.svg"

command -v potrace >/dev/null || { echo "potrace not found / potrace belum terpasang"; exit 1; }
IM=$(command -v magick || command -v convert || true)
[ -n "$IM" ] || { echo "ImageMagick not found / ImageMagick belum terpasang"; exit 1; }

TMP=$(mktemp -d)
# flatten transparency onto white, upscale small logos for smoother curves, threshold
"$IM" "$IN" -background white -alpha remove -alpha off -colorspace Gray \
  -resize '2000x2000<' -threshold "${TH}%" "$TMP/in.pbm"
potrace "$TMP/in.pbm" -s --flat -t 4 -a 1.0 -O 0.4 -C "$COLOR" -o "$OUT"
rm -rf "$TMP"
echo "SVG: $OUT"
echo "Next / Lanjut: node scripts/prepare_logo.mjs \"$OUT\""
