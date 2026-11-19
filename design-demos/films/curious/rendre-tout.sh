#!/bin/bash
# rendre-tout.sh — les quatre formats du film Curious., flou de mouvement (4 sous-images, obturateur 180°), 30 i/s
cd "$(dirname "$0")"
V=${1:-v01}
mkdir -p out/livraison
for R in "1920 1080 16x9" "1080 1920 9x16" "1080 1080 1x1" "1080 1350 4x5"; do
  set -- $R
  python3 ../outils/rendu.py --in film.html --out out/livraison/curious_${V}_$3_30fps.mp4 --w $1 --h $2 --fps 30 --sub 4 --jobs 4 --crf 17 2>&1 | grep -v "GL Driver"
done
