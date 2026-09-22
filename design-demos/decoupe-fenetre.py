#!/usr/bin/env python3
"""
Decoupe de la fenetre — le vert de la vitre devient transparent.

On depose les rendus dans design-demos/entrees/ :

    decor-16x9.png        ordinateur (obligatoire)
    decor-4x5.png         telephone  (facultatif)
    decor-nuit-16x9.png   nuit       (facultatif, idem en 4x5)
    vue.gif               ce qu'on voit par la fenetre (ou .mp4, .mov, .webm)

puis :

    python3 design-demos/decoupe-fenetre.py

Sortie : public/assets/hero/decor-*.webp (avec transparence), et la
fiche — ou est la vitre dans chaque image — ecrite directement dans
index.html, entre les marqueurs `decor:fiche`. Pas de fichier a charger :
aucune requete, aucune 404 en production, aucun decor qui arrive en
retard. Tant que la fiche est vide, le hero reste tel qu'il est.

    python3 design-demos/decoupe-fenetre.py --retire   # vide la fiche

Pourquoi decouper hors ligne plutot qu'incruster dans la page : une
incrustation en direct laisse des franges vertes et coute a chaque image.
Ici le GIF vit dans un calque derriere l'illustration, on peut le changer
sans retoucher l'image, et le bord de la vitre est calcule une fois pour
toutes.
"""
import json
import shutil
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ENTREES = Path("design-demos/entrees")
SORTIE = Path("public/assets/hero")
VERT = np.array([0, 177, 64], dtype=np.float32)   # #00B140, le vert demande

# Le vert d'incrustation est tres sature et tres precis ; celui d'une plante
# est plus sombre, plus jaune, plus gris. On mesure donc « combien le vert
# depasse les deux autres canaux », et on ne decoupe que la ou ca depasse
# franchement — et seulement dans la vitre, jamais ailleurs dans le decor.
FORT, FAIBLE = 0.30, 0.16


def force_du_vert(rgb):
    """0 = pas vert du tout ; ~0.44 = le vert de la plaque."""
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    return np.clip((g - np.maximum(r, b)) / 255.0, 0.0, 1.0)


def composantes(masque):
    """Les regions connexes d'un masque, sans scipy : remplissage par pile."""
    h, w = masque.shape
    vu = np.zeros_like(masque, dtype=bool)
    regions = []
    for y0 in range(h):
        for x0 in range(w):
            if not masque[y0, x0] or vu[y0, x0]:
                continue
            pile = [(y0, x0)]
            vu[y0, x0] = True
            xs, ys = [], []
            while pile:
                y, x = pile.pop()
                xs.append(x); ys.append(y)
                for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    ny, nx = y + dy, x + dx
                    if 0 <= ny < h and 0 <= nx < w and masque[ny, nx] and not vu[ny, nx]:
                        vu[ny, nx] = True
                        pile.append((ny, nx))
            regions.append((min(xs), min(ys), max(xs), max(ys), len(xs)))
    return regions


def decoupe(chemin):
    im = Image.open(chemin).convert("RGB")
    W, H = im.size
    rgb = np.asarray(im, dtype=np.float32)
    force = force_du_vert(rgb)

    # 1. Ou est la vitre ? On cherche sur une image reduite, c'est assez
    #    precis pour une boite et cent fois plus rapide.
    pas = max(1, round(max(W, H) / 640))
    petit = force[::pas, ::pas] > FORT
    regions = composantes(petit)
    h, w = petit.shape
    # La vitre est grande et centree. Une plante ou un reflet vert, meme
    # franc, n'est ni l'un ni l'autre : on les ignore.
    retenues = [r for r in regions
                if r[4] > w * h * 0.004
                and w * 0.2 < (r[0] + r[2]) / 2 < w * 0.8
                and h * 0.15 < (r[1] + r[3]) / 2 < h * 0.85]
    if not retenues:
        raise SystemExit(f"{chemin.name} : aucune vitre verte trouvee au centre.")
    # Les meneaux coupent la vitre en plusieurs carreaux : on les reunit.
    x0 = min(r[0] for r in retenues) * pas; y0 = min(r[1] for r in retenues) * pas
    x1 = (max(r[2] for r in retenues) + 1) * pas; y1 = (max(r[3] for r in retenues) + 1) * pas
    x0, y0 = max(0, x0 - pas), max(0, y0 - pas)
    x1, y1 = min(W, x1 + pas), min(H, y1 + pas)

    # 2. La transparence, seulement dans la boite de la vitre. Au bord, la
    #    matte est douce : l'illustration a des traits antialiases, un
    #    decoupage tout-ou-rien laisserait un liseré dentele.
    alpha = np.full((H, W), 255.0, dtype=np.float32)
    zone = force[y0:y1, x0:x1]
    a = 1.0 - np.clip((zone - FAIBLE) / (FORT - FAIBLE), 0.0, 1.0)
    alpha[y0:y1, x0:x1] = a * 255.0

    # 3. Le reflet vert. Sur les pixels de bord, le vert deborde encore sur
    #    le cadre : on le ramene au niveau des deux autres canaux.
    bord = (a > 0.02) & (a < 0.98)
    r, g, b = rgb[y0:y1, x0:x1, 0], rgb[y0:y1, x0:x1, 1], rgb[y0:y1, x0:x1, 2]
    g[bord] = np.minimum(g[bord], np.maximum(r[bord], b[bord]) + 6)

    rgba = np.dstack([rgb, alpha]).clip(0, 255).astype(np.uint8)
    sortie = Image.fromarray(rgba)            # H x L x 4 en octets : RGBA

    # La vitre en pourcentage de l'image : c'est ce que la page utilise.
    vitre = {"x0": round(x0 / W * 100, 2), "y0": round(y0 / H * 100, 2),
             "x1": round(x1 / W * 100, 2), "y1": round(y1 / H * 100, 2)}
    transparents = int((alpha < 8).sum())
    return sortie, (W, H), vitre, transparents


def prepare_vue(fiche):
    """La vue par la fenetre : un GIF devient une video.

    Un GIF plein cadre pese souvent dix fois ce que pese la meme sequence
    en video, ne se met pas en pause, et ne se decode pas au GPU. On le
    convertit donc en MP4 et en WebM, plus une image fixe : c'est elle
    qu'on montre en mouvement reduit et pendant le chargement.
    """
    sources = [f for f in sorted(ENTREES.glob("vue.*"))
               if f.suffix.lower() in (".gif", ".mp4", ".mov", ".webm", ".webp", ".m4v")]
    if not sources:
        return
    src = sources[0]
    if not shutil.which("ffmpeg"):
        print("ffmpeg absent : la vue ne peut pas etre convertie.")
        return
    # Largeur bornee et paire : H.264 refuse les dimensions impaires.
    echelle = "scale='min(1600,iw)':-2:flags=lanczos,fps=30"
    mp4, webm, affiche = SORTIE / "vue.mp4", SORTIE / "vue.webm", SORTIE / "vue.jpg"
    commun = ["ffmpeg", "-y", "-loglevel", "error", "-i", str(src), "-an", "-vf", echelle]
    subprocess.run(commun + ["-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "26",
                             "-preset", "slow", "-movflags", "+faststart", str(mp4)], check=True)
    # Un GIF se decode avec un canal alpha, que VP9 refuse ; la vue n'en a
    # pas besoin, elle est derriere une vitre.
    subprocess.run(commun + ["-c:v", "libvpx-vp9", "-pix_fmt", "yuv420p", "-crf", "36",
                             "-b:v", "0", "-row-mt", "1", str(webm)], check=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(src), "-vf",
                    "scale='min(1600,iw)':-2", "-frames:v", "1", "-q:v", "3", str(affiche)], check=True)
    sonde = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                            "stream=width,height", "-of", "csv=p=0", str(mp4)],
                           capture_output=True, text=True).stdout.strip().split(",")
    fiche["vue"] = {"mp4": "/assets/hero/vue.mp4", "webm": "/assets/hero/vue.webm",
                    "affiche": "/assets/hero/vue.jpg",
                    "w": int(sonde[0]), "h": int(sonde[1])}
    print(f"{src.name:24} → vue.mp4 {mp4.stat().st_size // 1024} ko, "
          f"vue.webm {webm.stat().st_size // 1024} ko, image fixe {affiche.stat().st_size // 1024} ko "
          f"(source {src.stat().st_size // 1024} ko)")


PAGE = Path("index.html")
DEBUT, FIN = "<!-- decor:fiche -->", "<!-- /decor:fiche -->"


def ecrit_fiche(fiche):
    """Pose la fiche dans la page, entre ses deux marqueurs."""
    t = PAGE.read_text()
    if DEBUT not in t or FIN not in t:
        raise SystemExit("Marqueurs decor:fiche introuvables dans index.html.")
    d, f = t.index(DEBUT) + len(DEBUT), t.index(FIN)
    corps = ("" if fiche is None else
             '<script type="application/json" data-decor-fiche>'
             + json.dumps(fiche, ensure_ascii=False, separators=(",", ":")) + "</script>")
    PAGE.write_text(t[:d] + corps + t[f:])
    print("→ fiche " + ("retiree de" if fiche is None else "ecrite dans") + " index.html")


def main():
    if "--retire" in sys.argv:
        ecrit_fiche(None)
        return
    if not ENTREES.exists():
        ENTREES.mkdir(parents=True)
        print(f"Depose les rendus dans {ENTREES}/ puis relance.")
        return
    SORTIE.mkdir(parents=True, exist_ok=True)
    fiche = {}
    for chemin in sorted(ENTREES.glob("decor-*.*")):
        if chemin.suffix.lower() not in (".png", ".jpg", ".jpeg", ".webp"):
            continue
        nom = chemin.stem                       # decor-16x9, decor-nuit-4x5...
        image, (W, H), vitre, transparents = decoupe(chemin)
        cible = SORTIE / f"{nom}.webp"
        image.save(cible, "WEBP", quality=88, alpha_quality=92, method=6)
        fiche[nom.replace("decor-", "")] = {
            "src": f"/assets/hero/{nom}.webp", "w": W, "h": H, "vitre": vitre,
        }
        ko = cible.stat().st_size // 1024
        print(f"{chemin.name:24} {W}x{H}  vitre x {vitre['x0']}→{vitre['x1']} %  "
              f"y {vitre['y0']}→{vitre['y1']} %  {transparents} px transparents  {ko} ko")
    if not fiche:
        print(f"Aucun rendu dans {ENTREES}/ (decor-16x9.png attendu).")
        return
    prepare_vue(fiche)
    ecrit_fiche(fiche)


if __name__ == "__main__":
    main()
