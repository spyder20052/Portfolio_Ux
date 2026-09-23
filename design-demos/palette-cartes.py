#!/usr/bin/env python3
"""
La palette de chaque carte du ruban, ecrite dans la page.

Le fond de la section prend les couleurs du visuel qui passe au centre.
Les extraire dans le navigateur coute cher et depend du reseau ; on les
calcule une fois ici et on les pose sur chaque carte (`data-teintes`).

Trois teintes par image : les plus presentes, en ecartant le gris et en
preferant ce qui a de la couleur — c'est ce qu'on percoit d'une image
vue de loin.

    python3 design-demos/palette-cartes.py
"""
import colorsys
import pathlib
import re
from PIL import Image

RACINE = pathlib.Path(__file__).resolve().parent.parent
PAGE = RACINE / "index.html"


def teintes(chemin, combien=3):
    im = Image.open(chemin).convert("RGB")
    im.thumbnail((140, 140))
    # Quantification adaptative : les aplats ressortent, le bruit se fond.
    q = im.quantize(colors=24, method=Image.Quantize.FASTOCTREE).convert("RGB")
    comptes = {}
    for c, (r, g, b) in q.getcolors(q.width * q.height):
        h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
        # Le poids : la surface, relevee par la saturation et coupee aux
        # extremes (un fond blanc ou noir ne dit rien de la couleur).
        bord = 1 - abs(l - 0.5) * 1.4
        comptes[(r, g, b)] = c * (0.35 + s) * max(0.1, bord)
    tri = sorted(comptes, key=comptes.get, reverse=True)
    gardees = []
    for col in tri:
        # Pas deux fois la meme : on ecarte ce qui est trop proche.
        if all(sum((a - b) ** 2 for a, b in zip(col, g)) > 2600 for g in gardees):
            gardees.append(col)
        if len(gardees) == combien:
            break
    while len(gardees) < combien:
        gardees.append(gardees[-1] if gardees else (200, 200, 200))
    return ["#%02X%02X%02X" % c for c in gardees]


def main():
    page = PAGE.read_text()
    faits = 0

    def pose(m):
        nonlocal faits
        bloc, src = m.group(0), m.group(1)
        fichier = RACINE / "public" / src.lstrip("/")
        if not fichier.exists():
            print("absent :", src)
            return bloc
        cols = ",".join(teintes(fichier))
        faits += 1
        bloc = re.sub(r' data-teintes="[^"]*"', "", bloc)
        return bloc.replace("<li class=\"carte\"", f'<li class="carte" data-teintes="{cols}"', 1)

    page = re.sub(
        r'<li class="carte".*?src="([^"]+)".*?</li>',
        pose, page, flags=re.S,
    )
    PAGE.write_text(page)
    print(f"{faits} cartes teintees")


main()
