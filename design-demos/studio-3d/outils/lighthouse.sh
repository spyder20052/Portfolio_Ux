#!/bin/sh
# Mesure la version de production servie sur 5195 : n passages mobile + 2 ordinateur, résumé lisible.
# sh outils/lighthouse.sh <préfixe> [n=3] [url] → research_notes/da-3d/experience/<préfixe>-lighthouse-*.json
# Le premier passage après un build est souvent « à froid » (plus bas) ; un passage sur 3-4 donne 62-65 (problème ouvert).
set -e
P=${1:-ilot-essai}; N=${2:-3}
D="$(cd "$(dirname "$0")/../../../research_notes/da-3d/${LH_DOSSIER:-experience}" && pwd)"
U=${3:-http://localhost:5195/ilot.html}
F='--chrome-flags=--headless=new --use-angle=metal --enable-unsafe-swiftshader'
resume() { python3 -c "
import json,sys
r=json.load(open(sys.argv[1])); a=r['audits']; c=r['categories']
print(sys.argv[1].split('/')[-1], {k:round(v['score']*100) for k,v in c.items()}, 'LCP', a['largest-contentful-paint']['displayValue'], 'TBT', a['total-blocking-time']['displayValue'], 'poids', round(a['total-byte-weight']['numericValue']/1024), 'Kio', 'erreurs console', len(a['errors-in-console']['details'].get('items', [])))" "$1"; }
i=1; while [ $i -le $N ]; do npx --yes lighthouse@12 "$U" --quiet "$F" --output=json --output-path="$D/$P-lighthouse-mobile-$i.json" >/dev/null 2>&1; resume "$D/$P-lighthouse-mobile-$i.json"; i=$((i+1)); done
for i in 1 2; do npx --yes lighthouse@12 "$U" --preset=desktop --quiet "$F" --output=json --output-path="$D/$P-lighthouse-desktop-$i.json" >/dev/null 2>&1; resume "$D/$P-lighthouse-desktop-$i.json"; done
