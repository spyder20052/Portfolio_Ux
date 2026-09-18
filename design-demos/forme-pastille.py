#!/usr/bin/env python3
"""
La forme vivante de la pastille du titre : une matiere chaude qui se
rassemble et se defait, sans fin.

    python3 design-demos/forme-pastille.py

Produit `assets/hero/forme.webp` (la boucle) et `forme-fixe.webp` (son
image fixe, pour la pause et le mouvement reduit).

Deux choses a savoir avant d'y toucher :

1. La boucle est sans couture parce que le temps est echantillonne sur un
   cercle : la derniere image rejoint la premiere.

2. La taille du fichier ne vient pas de la qualite des couleurs mais du
   CANAL ALPHA, que WebP encode sans perte par defaut. Passer de qualite
   46 a 68 ne changeait que dix kilo-octets ; compresser l'alpha en fait
   gagner cent trente. D'ou la chaine d'encodage : `cwebp` image par
   image avec `-alpha_q`, puis `webpmux` pour les assembler. Les
   indicateurs `+1-b` disent « efface le fond, ne fusionne pas » : sans
   eux, chaque image se superposerait a la precedente et la forme
   laisserait une trainee.

La resolution vise la pastille ouverte (x2,4) sur un ecran a deux pixels
par point, soit environ 820 px de large.
"""
import os
import shutil
import subprocess
import sys
import tempfile

import numpy as np
from PIL import Image

W, H, N = 880, 424, 36          # 2,07:1 comme la pastille — 2 s
QUALITE, ALPHA = 70, 60
SORTIE = os.path.join(os.path.dirname(__file__), '..', 'assets', 'hero')

yy, xx = np.mgrid[0:H, 0:W]
u, v = xx / W, yy / H
ar = W / H


def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def champ(t):
    """Trois noyaux en orbite : ils fusionnent des qu'ils se rapprochent."""
    f = np.zeros((H, W))
    for i in range(3):
        a = 2 * np.pi * (t + i / 3)
        cx = 0.5 + 0.17 * np.cos(a) * (0.9 + 0.3 * np.sin(a * 2 + i))
        cy = 0.5 + 0.12 * np.sin(a + i * 1.7)
        r = 0.315 * (0.86 + 0.24 * np.sin(2 * np.pi * t * 2 + i * 2.1))
        f += (r * r) / (((u - cx) * ar) ** 2 + (v - cy) ** 2 + 1e-4)
    return f


def image(t):
    f = champ(t)
    # La bande de seuil est etroite : c'est elle qui fait la nettete de la
    # silhouette. Large, la forme parait floue quelle que soit sa taille.
    masque = ss(1.0, 1.06, f)
    chaud = np.stack([238 - 24 * v, 152 - 70 * v + 22 * u, 94 - 46 * v], -1)
    arete = (ss(1.06, 1.16, f) - ss(1.16, 1.6, f))[..., None]   # une arete de lumiere
    rgb = np.clip(chaud + 30 * arete, 0, 255)
    return Image.fromarray(np.dstack([rgb, masque * 255]).astype(np.uint8))


def main():
    for outil in ('cwebp', 'webpmux'):
        if not shutil.which(outil):
            sys.exit(f"{outil} est introuvable (brew install webp)")

    os.makedirs(SORTIE, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        morceaux = []
        for k in range(N):
            brut = os.path.join(tmp, f"{k:03d}.png")
            image(k / N).save(brut)
            comprime = os.path.join(tmp, f"{k:03d}.webp")
            subprocess.run(['cwebp', '-quiet', '-q', str(QUALITE),
                            '-alpha_q', str(ALPHA), '-m', '6', brut, '-o', comprime], check=True)
            # +duree+x+y+efface le fond+pas de fusion
            morceaux += ['-frame', comprime, f"+{round(2000 / N)}+0+0+1-b"]

        boucle = os.path.join(SORTIE, 'forme.webp')
        subprocess.run(['webpmux', *morceaux, '-loop', '0',
                        '-bgcolor', '0,0,0,0', '-o', boucle], check=True)
        image(0).save(os.path.join(SORTIE, 'forme-fixe.webp'), quality=88, method=6)

    ko = os.path.getsize(boucle) / 1024
    print(f"{W}x{H}, {N} images, qualite {QUALITE}, alpha {ALPHA} → {ko:.0f} ko")


if __name__ == '__main__':
    main()
