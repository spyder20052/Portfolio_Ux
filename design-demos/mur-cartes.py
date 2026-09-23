#!/usr/bin/env python3
"""
Le mur de la section 03 : le visuel du centre, enorme et flou.

On ne floute pas une grande image — on en fabrique une minuscule et on
la laisse s'agrandir. Quarante-huit pixels de large suffisent : etires
a l'ecran, ils ne sont plus qu'une nappe de couleurs, et le fichier
pese moins qu'une ligne de texte.

    python3 design-demos/mur-cartes.py
"""
import pathlib
import re
from PIL import Image, ImageFilter

RACINE = pathlib.Path(__file__).resolve().parent.parent
PAGE = RACINE / "index.html"
LARGE = 48


def mur(src):
    fichier = RACINE / "public" / src.lstrip("/")
    im = Image.open(fichier).convert("RGB")
    h = max(8, round(LARGE * im.height / im.width))
    petite = im.resize((LARGE, h), Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.1))
    sortie = fichier.with_name(fichier.stem.replace("-small", "") + "-mur.webp")
    petite.save(sortie, quality=82, method=6)
    return "/" + str(sortie.relative_to(RACINE / "public")), sortie.stat().st_size


def main():
    page = PAGE.read_text()
    poids = 0
    faits = 0

    def pose(m):
        nonlocal poids, faits
        bloc, src = m.group(0), m.group(1)
        chemin, taille = mur(src)
        poids += taille
        faits += 1
        bloc = re.sub(r' data-mur="[^"]*"', "", bloc)
        return bloc.replace('<li class="carte"', f'<li class="carte" data-mur="{chemin}"', 1)

    page = re.sub(r'<li class="carte".*?src="([^"]+)".*?</li>', pose, page, flags=re.S)
    PAGE.write_text(page)
    print(f"{faits} murs, {poids / 1024:.1f} Ko en tout")


main()
