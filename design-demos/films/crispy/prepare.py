#!/usr/bin/env python3
"""prepare.py — les assets du film Mr Crispy, à partir du fichier Figma (assets/figma/, téléchargés avec le connecteur Figma)
et du tournage du prototype (rush/ordinateur/).

  assets/plats/<nom>.png      les six plats du carrousel, détourés, recadrés sur leur contenu (≤ 1400 px)
  assets/logo.png             le logo MR CRISPY, pleine définition
  assets/pinceaux/p<k>.png    les coups de pinceau du site, séparés (blancs, teintables)
  assets/page/tuile-<k>.jpg   la page entière à 2×, en tuiles de 3840 × 2160 (un écran chacune)
  assets/donnees.js           le journal du tournage, les boîtes des éléments de la page, les couleurs des plats
"""
import json
from collections import deque
from pathlib import Path
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
ICI = Path(__file__).parent
F, A = ICI / 'assets' / 'figma', ICI / 'assets'
for d in ('plats', 'pinceaux', 'page'): (A / d).mkdir(parents=True, exist_ok=True)

# ---- les six plats (sources 4096 × 2304 du fichier Figma), dans l'ordre du carrousel
PLATS = [('burger', 'brut/img-03', '#FCB833'), ('pizza', 'plats/pizza-a', '#FF5800'), ('frites', 'plats/frites-a', '#FFE26F'),
         ('chawarma', 'plats/chawarma-a', '#5F573B'), ('smoothie', 'brut/img-05', '#FA736B'), ('jus', 'brut/img-12', '#73B700')]
plats = {}
for nom, src, couleur in PLATS:
    im = Image.open(F / src).convert('RGBA'); x0, y0, x1, y1 = im.getbbox(); m = 24
    im = im.crop((max(0, x0 - m), max(0, y0 - m), min(im.width, x1 + m), min(im.height, y1 + m)))
    im.thumbnail((1400, 1400), Image.LANCZOS); im.save(A / 'plats' / f'{nom}.png', optimize=True)
    plats[nom] = {'l': im.width, 'h': im.height, 'couleur': couleur}

# ---- le logo
lg = Image.open(F / 'accueil/logo-brut-a.png').convert('RGBA'); x0, y0, x1, y1 = lg.getbbox()
lg = lg.crop((x0 - 16, y0 - 16, x1 + 16, y1 + 16)); lg.save(A / 'logo.png', optimize=True)

# ---- les coups de pinceau : composantes connexes de la planche (repérées à 1/8, découpées en pleine définition)
pl = Image.open(F / 'brut/img-19').convert('RGBA'); al = np.asarray(pl.getchannel('A'))
pet = np.asarray(pl.getchannel('A').resize((pl.width // 8, pl.height // 8), Image.BOX)) > 8
vu = np.zeros_like(pet, bool); boites = []
for y in range(pet.shape[0]):
    for x in range(pet.shape[1]):
        if pet[y, x] and not vu[y, x]:
            q = deque([(y, x)]); vu[y, x] = True; ys, xs = [y], [x]
            while q:
                cy, cx = q.popleft()
                for dy in (-2, -1, 0, 1, 2):
                    for dx in (-2, -1, 0, 1, 2):
                        ny, nx = cy + dy, cx + dx
                        if 0 <= ny < pet.shape[0] and 0 <= nx < pet.shape[1] and pet[ny, nx] and not vu[ny, nx]:
                            vu[ny, nx] = True; q.append((ny, nx)); ys.append(ny); xs.append(nx)
            if len(ys) > 200: boites.append((min(xs) * 8, min(ys) * 8, (max(xs) + 1) * 8, (max(ys) + 1) * 8))
pinceaux = []
for k, (x0, y0, x1, y1) in enumerate(sorted(boites, key=lambda b: (b[1], b[0])), start=1):
    c = pl.crop((max(0, x0 - 8), max(0, y0 - 8), min(pl.width, x1 + 8), min(pl.height, y1 + 8))); c.save(A / 'pinceaux' / f'p{k}.png', optimize=True)
    pinceaux.append({'nom': f'p{k}', 'l': c.width, 'h': c.height})
# la bande de l'accueil : la source transparente du fichier (l'export du calque à 2× est opaque, son fond gris est inclus)
bd = Image.open(F / 'plats/bande-a').convert('RGBA'); bd = bd.crop(bd.getbbox()); bd.save(A / 'pinceaux' / 'bande.png', optimize=True)
pinceaux.append({'nom': 'bande', 'l': bd.width, 'h': bd.height})

# ---- la page à 2×, en tuiles d'un écran
pg = Image.open(F / 'page-x2.png').convert('RGB'); tuiles = []
for k in range(0, pg.height, 2160):
    t = pg.crop((0, k, 3840, min(pg.height, k + 2160))); t.save(A / 'page' / f'tuile-{k // 2160}.jpg', quality=93, subsampling=0, optimize=True)
    tuiles.append(t.height // 2)

# ---- les éléments de la page qui sortent (px CSS de la page, à 1×), relevés sur le rendu
PAGE = {
    'hauteur': pg.height // 2, 'tuiles': tuiles,
    'promos': [[189, 1714, 513, 374], [702, 1714, 515, 374], [1217, 1714, 514, 374]],
    'cartes': [[x, y, 302, 457] for y in (3981, 4496) for x in (221, 620, 1038, 1438)],
    'galerie': [[0, 7035, 457, 392], [483, 7035, 466, 392], [982, 7035, 467, 392], [1492, 7035, 428, 392]],
    'logoPied': [134, 8007, 391, 167],
}
# leurs découpes à 2× (elles sortent de la page en grand : le film les pose exactement sur leur place, puis les soulève)
(A / 'page' / 'el').mkdir(exist_ok=True)
for groupe in ('promos', 'cartes', 'galerie'):
    for k, (x, y, w, h) in enumerate(PAGE[groupe]):
        pg.crop((x * 2, y * 2, (x + w) * 2, (y + h) * 2)).save(A / 'page' / 'el' / f'{groupe}-{k}.jpg', quality=93, subsampling=0)
x, y, w, h = PAGE['logoPied']; lp = pg.crop((x * 2, y * 2, (x + w) * 2, (y + h) * 2))
J = json.load(open(ICI / 'rush' / 'ordinateur' / 'journal.json'))
im = J['images']
journal = {'meta': J['meta'], 'n': len(im), 'x': [i['x'] for i in im], 'y': [i['y'] for i in im],
           'appui': [i['appui'] for i in im], 'visible': [1 if i['visible'] else 0 for i in im]}
(A / 'donnees.js').write_text('/* écrit par prepare.py — ne pas éditer */\nwindow.D = ' + json.dumps(
    {'journal': journal, 'plats': plats, 'ordre': [p[0] for p in PLATS], 'pinceaux': pinceaux, 'page': PAGE,
     'logo': [lg.width, lg.height]}, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('plats', {k: (v['l'], v['h']) for k, v in plats.items()}, '· pinceaux', [(p['nom'], p['l'], p['h']) for p in pinceaux],
      '· tuiles', tuiles, '· journal', journal['n'], 'images')
