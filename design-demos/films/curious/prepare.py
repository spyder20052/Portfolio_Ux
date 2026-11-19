#!/usr/bin/env python3
"""prepare.py — écrit assets/journaux.js à partir des journaux du tournage (rush/<appareil>/journal.json) :
la position du pointeur, ses appuis et les boîtes suivies, image par image, lisibles par film.js sans réseau."""
import json
from pathlib import Path
ICI = Path(__file__).parent
out = {}
for app in ('ordinateur', 'telephone'):
    J = json.load(open(ICI / 'rush' / app / 'journal.json'))
    imgs = J['images']
    out[app] = {'meta': J['meta'], 'n': len(imgs),
                'x': [im['x'] for im in imgs], 'y': [im['y'] for im in imgs], 'appui': [im['appui'] for im in imgs],
                'visible': [1 if im['visible'] else 0 for im in imgs],
                'boites': {k: [im['boites'].get(k) for im in imgs] for k in (imgs[0]['boites'] or {})}}
(ICI / 'assets').mkdir(exist_ok=True)
(ICI / 'assets' / 'journaux.js').write_text('/* écrit par prepare.py — ne pas éditer */\nwindow.J = ' + json.dumps(out, separators=(',', ':')) + ';\n')
print({k: v['n'] for k, v in out.items()}, 'images →', ICI / 'assets' / 'journaux.js')
