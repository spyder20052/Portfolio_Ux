#!/bin/bash
# rendu des trois formats restants, 4 morceaux en parallèle (6 saturaient la carte graphique en 9:16 : perte du contexte WebGL)
cd "$(dirname "$0")"
for R in "1080 1920 9x16" "1080 1080 1x1" "1080 1350 4x5"; do
  set -- $R
  python3 ../outils/rendu.py --in film.html --out out/livraison/curious_v01_$3_30fps.mp4 --w $1 --h $2 --fps 30 --sub 4 --jobs 4 --crf 17 2>&1 | grep -v "GL Driver"
done
