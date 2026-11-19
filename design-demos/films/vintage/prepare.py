#!/usr/bin/env python3
"""prepare.py — transforme les captures (rush/calques) en assets légers pour le film, et écrit assets/donnees.js.

Pages : JPEG 4:4:4 (le texte de l'interface reste net), recadrées à la hauteur utile.
Pièces : PNG avec transparence (cartes produit, cartes d'engagement, bloc tomate, parcours, carton…).
Boîtes : px CSS dans le repère du document de chaque page (1440 de large sur ordinateur, 390 sur téléphone).
"""
import json
from pathlib import Path
from PIL import Image, ImageDraw
Image.MAX_IMAGE_PIXELS = None
ICI = Path(__file__).parent
R = ICI / 'rush' / 'calques'
DPR = {'desktop': 2, 'mobile': 3}
COURT = {'desktop': 'd', 'mobile': 'm'}
# hauteur utile de chaque page (px CSS) : ce que le film montre, pas plus
UTILE = {
    'desktop': {'home': 5204, 'femme': 2200, 'chaussures': 2200, 'produit': 1500, 'app': 2637, 'comment': 3456, 'vendre': 912},
    'mobile': {'home': 4300, 'femme': 2600, 'chaussures': 2600, 'produit': 1600, 'app': 1800, 'comment': 2600, 'vendre': 900},
}
donnees = {'d': {}, 'm': {}}

def jpeg(im, path):
    im.convert('RGB').save(path, quality=93, subsampling=0, optimize=True)

def arrondi(im, r):
    """masque aux coins arrondis (r en px de l'image)"""
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, im.width - 1, im.height - 1), r, fill=255)
    out = im.convert('RGBA'); out.putalpha(m); return out

for dev, k in COURT.items():
    out = ICI / 'assets' / k; (out / 'pieces').mkdir(parents=True, exist_ok=True); s = DPR[dev]
    for page, H in UTILE[dev].items():
        src = R / dev / f'{page}-page.png'
        if not src.exists(): continue
        im = Image.open(src); H = min(H, im.height // s)
        jpeg(im.crop((0, 0, im.width, H * s)), out / f'{page}.jpg')
        boxes = json.load(open(R / dev / f'{page}.json'))
        boxes['__img'] = [im.width // s, H]
        donnees[k][page] = boxes
        for var in ('sansprix', 'ui', 'ecran'):
            v = R / dev / (f'{page}-{var}.png')
            if v.exists():
                vi = Image.open(v)
                if vi.mode == 'RGBA': vi.save(out / f'{page}-{var}.png', optimize=True)
                else: jpeg(vi.crop((0, 0, vi.width, min(vi.height, H * s))), out / f'{page}-{var}.jpg')
    # pièces déjà isolées à la capture (cartes produit, barres du téléphone)
    for p in sorted((R / dev / 'pieces').glob('*.png')):
        Image.open(p).save(out / 'pieces' / p.name, optimize=True)

# pièces découpées dans la pleine page d'accueil (ordinateur) : leurs coins sont arrondis comme sur le site
home = Image.open(R / 'desktop' / 'home-page.png').convert('RGB'); B = donnees['d']['home']; s = 2
def piece(nom, box, rayon=0, marge=0):
    x, y, w, h = box
    c = home.crop((round((x - marge) * s), round((y - marge) * s), round((x + w + marge) * s), round((y + h + marge) * s)))
    if rayon: c = arrondi(c, rayon * s)
    c.save(ICI / 'assets' / 'd' / 'pieces' / f'{nom}.png', optimize=True)
    return [x - marge, y - marge, w + 2 * marge, h + 2 * marge]
P = donnees['d']['pieces'] = {}
for i, b in enumerate(B['engagements_cartes']): P[f'engagement-{i}'] = piece(f'engagement-{i}', b, 16)
P['cartons'] = piece('cartons', B['cartons_btn'], 24)
P['vends'] = piece('vends', B['vends'], 28)
P['vends_flux'] = piece('vends-flux', B['vends_flux'], 31)
P['vends_btn'] = piece('vends-btn', B['vends_btn'], 23.25)
P['deballer'] = piece('deballer', B['deballer'], 21.05)
# icônes du parcours vendeur, en blanc sur transparent (pour les allumer sur une pastille tomate)
import numpy as np
fx, fy = B['vends_flux'][:2]
for i, cx in enumerate([220, 345.5, 471.5], start=1):
    c = home.crop((round((fx + cx - 15) * s), round((fy + 58 - 15) * s), round((fx + cx + 15) * s), round((fy + 58 + 15) * s)))
    a = np.asarray(c.convert('L')).astype(float); fond = np.percentile(a, 90); encre = a.min()
    alpha = np.clip((fond - a) / max(1, fond - encre), 0, 1) ** .9
    out = np.zeros((*a.shape, 4), np.uint8); out[..., :3] = 255; out[..., 3] = (alpha * 255).astype(np.uint8)
    Image.fromarray(out, 'RGBA').save(ICI / 'assets' / 'd' / 'pieces' / f'etape-icone-{i}.png')
P['flux_centres'] = [[fx + cx, fy + 58] for cx in (94, 220, 345.5, 471.5)]
for i, b in enumerate(B['etapes_cartes']): P[f'etape-{i}'] = piece(f'etape-{i}', b, 16)
P['final'] = piece('final', B['final'], 24)

(ICI / 'assets' / 'donnees.js').write_text('/* écrit par prepare.py — ne pas éditer */\nwindow.D = ' + json.dumps(donnees, ensure_ascii=False) + ';\n')
print('assets prêts :', {k: list(v) for k, v in donnees.items()})
