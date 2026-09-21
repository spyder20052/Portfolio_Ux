#!/usr/bin/env python3
"""
Forge de l'evasion — la sortie de la matiere, dessinee image par image.

Le principe : on n'interpole pas une forme de depart vers une forme
d'arrivee. On ECRIT chaque image. La matiere est un champ de metaballes ;
a chaque image on place les noyaux selon une choregraphie, on extrait le
contour du champ, et on l'exporte en trace SVG. A l'execution il n'y a
plus qu'a changer le trace selon l'avancee du defilement.

C'est ce qui permet l'anticipation, l'ecrasement, l'etirement, la
traine — les principes de l'animation — au lieu d'un fondu.

    python3 design-demos/forge-evasion.py
    python3 design-demos/forge-evasion.py --apercu    # dessine en ASCII

Sortie : js/data/evasion.js
"""
import math
import sys

import numpy as np

IMAGES = 72          # le nombre d'images de la sequence
BOITE = 1000.0       # le repere : un carre de 1000, centre en (500, 500)
GRILLE = 232         # finesse du calcul du contour
MARGE = 260.0        # on calcule au-dela de la boite : les gouttes sortent
ISO = 1.0            # le niveau du champ qui fait la surface
# Un second niveau, plus haut : la ou la matiere est epaisse. C'est lui
# qui donne le volume — une silhouette plate remplie d'un degre fixe ne
# ressemble a rien, une matiere a un coeur clair et un bord dense.
ISO_COEUR = 2.9
COEUR_DE, COEUR_A = 13, 52   # avant, la matiere est trop petite pour avoir un dedans ;
                             # apres, tout est couvert et le coeur ne se voit plus
SORTIE = "js/data/evasion.js"

CX, CY = BOITE / 2, BOITE / 2
# La direction de la fuite : vers le haut a droite, en diagonale. Une
# sortie horizontale se lirait comme un glissement, une verticale comme
# une fontaine. La diagonale se lit comme une echappee.
ANGLE = math.radians(-34)
DIR = (math.cos(ANGLE), math.sin(ANGLE))


def etirement(v):
    """De combien un noyau s'allonge a la vitesse v.

    Une reponse lineaire etire deja le corps pendant qu'il se tasse, et
    sature des le jet. Il faut une courbe : presque rien en dessous de
    cent unites par seconde, beaucoup au-dela, sans jamais exploser.
    """
    return 1.0 + 3.0 * (v / (v + 700.0))


def lisse(a, b, x):
    t = min(1.0, max(0.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def bruit(graine, t, vitesse=1.0):
    """Un desordre reproductible : la meme sequence a chaque forge."""
    return (math.sin(graine * 12.9898 + t * 6.2831 * vitesse)
            + 0.5 * math.sin(graine * 43.233 + t * 11.7 * vitesse)) / 1.5


# ── La choregraphie ────────────────────────────────────────────────
#
#   0.00 → 0.17  ELLE SE TASSE      anticipation : elle se ramasse et
#                                   pousse contre la paroi
#   0.17 → 0.29  LA FISSURE         un doigt de matiere passe
#   0.29 → 0.54  LE JET             elle se vide par la fente, des
#                                   gouttes se detachent
#   0.54 → 0.82  L'EXPANSION        la tete enfle et prend tout
#   0.82 → 1.00  LE PLEIN           tout se rejoint, le bord vit encore
DT = 1.0 / (IMAGES - 1)


def noyaux(t):
    """Les noyaux a l'instant t, avec leur vitesse.

    La vitesse n'est pas ecrite a la main : on reprend les memes noyaux
    une image plus tot et on fait la difference. L'etirement ne peut
    donc jamais contredire le deplacement.
    """
    ici = places(t)
    avant = places(max(0.0, t - DT))
    out = []
    for cle, (x, y, r) in ici.items():
        px, py, _ = avant.get(cle, (x, y, r))
        out.append((x, y, r, (x - px) / DT, (y - py) / DT))
    return out


def places(t):
    """Ou se trouve chaque noyau a l'instant t. Cle → (x, y, rayon)."""
    out = {}

    tasse = lisse(0.0, 0.17, t)
    fissure = lisse(0.15, 0.30, t)
    jet = lisse(0.26, 0.56, t)
    expansion = lisse(0.50, 0.86, t)
    plein = lisse(0.80, 1.0, t)

    # ── Le corps. Trois noyaux en ligne font la capsule de depart, a
    # la meme proportion que la cage du titre : deux fois plus large que
    # haute. Il se ramasse — plus court, plus epais, a volume constant,
    # c'est l'ecrasement — puis se vide vers la fente.
    reste = max(0.0, 1.0 - lisse(0.32, 0.60, t))
    if reste > 0.01:
        ecart = 13.4 * (1 - tasse * 0.26) * (1 - jet * 0.55)
        epais = 8.4 * (1 + tasse * 0.09) * (0.35 + 0.65 * reste)
        pousse = tasse * 4.5 + jet * 11.0
        for k in (-1, 0, 1):
            out[f"corps{k}"] = (
                CX + k * ecart + DIR[0] * pousse + bruit(k * 3.1, t, 1.6) * 0.7,
                CY + k * ecart * 0.10 + DIR[1] * pousse + bruit(k * 7.7, t, 1.4) * 0.6,
                epais * (1.0 - 0.08 * abs(k)),
            )

    # ── Le col. C'est le detail qui fait le liquide : entre le corps
    # et la tete qui s'echappe, un filament s'etire et s'amincit, puis
    # se pince. Sans lui, une goutte qui part n'est qu'une bille qui
    # glisse.
    tete_loin = 0.0
    if fissure > 0.001:
        pince = lisse(0.30, 0.38, t)          # le moment ou le col casse
        tete_loin = 15 + lisse(0.17, 0.50, t) * 190 + expansion * 520
        if pince < 0.999:
            for i in range(4):
                f_ = (i + 1) / 5
                # Il s'amincit a mesure qu'il s'etire, et plus vite au
                # milieu : c'est la ou ca casse.
                mince = (1 - pince) * (1 - 0.55 * math.sin(f_ * math.pi))
                r = (4.6 - f_ * 1.2) * mince
                if r < 0.5:
                    continue
                out[f"col{i}"] = (
                    CX + DIR[0] * (10 + (tete_loin - 10) * f_),
                    CY + DIR[1] * (10 + (tete_loin - 10) * f_),
                    r,
                )

        # La tete : elle part, elle grossit un peu — elle emporte de la
        # matiere — puis elle se disloque dans le jet.
        rt = (5.5 + lisse(0.17, 0.42, t) * 7.0) * max(0.0, 1 - lisse(0.44, 0.60, t))
        if rt > 0.5:
            out["tete"] = (CX + DIR[0] * tete_loin, CY + DIR[1] * tete_loin, rt)

    # ── Les satellites. Quand un col casse, il ne disparait pas : il se
    # retracte en une ou deux gouttelettes, restees en arriere.
    if t > 0.33:
        recul = lisse(0.33, 0.66, t)
        for i in range(2):
            r = (2.3 - i * 0.7) * max(0.0, 1 - lisse(0.52, 0.74, t))
            if r < 0.5:
                continue
            loin = 42 + i * 26 + recul * (30 + i * 46)
            trav = (1 if i else -1) * (7 + recul * 26)
            out[f"sat{i}"] = (
                CX + DIR[0] * loin - DIR[1] * trav,
                CY + DIR[1] * loin + DIR[0] * trav,
                r,
            )

    # ── Le jet. Il ne gonfle pas : il GICLE. Une nappe de gouttes
    # lancees dans un cone, chacune a son heure, chacune freinee par
    # l'air — d(T) = v*tau*(1 - e^-T/tau). Elles ralentissent donc
    # toutes seules, et c'est ce ralentissement qu'on lit comme du reel.
    TAU = 0.40
    for i in range(34):
        f_ = i / 33
        lance = 0.24 + f_ * 0.26 + abs(bruit(i * 2.3, 0.0)) * 0.06
        T = t - lance
        if T <= 0:
            continue
        # Les premieres partent le plus vite : le jet s'essouffle.
        v0 = (2600 - f_ * 1250) * (0.75 + abs(bruit(i * 5.1, 0.0)) * 0.6)
        loin = 12 + v0 * TAU * (1 - math.exp(-T / TAU))
        ang = ANGLE + bruit(i * 9.7, 0.0) * (0.30 + f_ * 0.62)
        # Elles maigrissent en s'etalant, jamais jusqu'a zero d'un coup.
        r = (2.2 + abs(bruit(i * 1.9, 0.0)) * 5.4) * (0.5 + lisse(0.0, 0.16, T) * 1.1)
        r *= (1 + expansion * 2.4)
        r *= max(0.12, 1 - lisse(0.30, 0.92, T) * 0.55)
        out[f"jet{i}"] = (
            CX + math.cos(ang) * loin + bruit(i * 6.2, t, 1.6) * 5 * min(1.0, T * 4),
            CY + math.sin(ang) * loin + bruit(i * 8.8, t, 1.5) * 5 * min(1.0, T * 4),
            r,
        )

    # ── Le flot. Derriere le jet, la matiere continue de sortir et
    # s'etale — c'est elle qui finit par tout couvrir. Elle ne gonfle
    # pas depuis un point : elle avance en nappe, le long de la meme
    # direction, en s'elargissant.
    if expansion > 0.001:
        for k in range(7):
            f_ = k / 6
            av = expansion * (120 + f_ * 620) + plein * (240 + f_ * 520)
            trav = (f_ - 0.5) * (expansion * 520 + plein * 900)
            r = (18 + expansion * 210 + plein * 420) * (0.62 + 0.38 * math.cos((f_ - 0.5) * 2.4))
            r *= 1 + bruit(k * 11.3, 0.0) * 0.16
            out[f"flot{k}"] = (
                CX + DIR[0] * av - DIR[1] * trav + bruit(k * 3.7, t, 0.9) * r * 0.16,
                CY + DIR[1] * av + DIR[0] * trav + bruit(k * 6.1, t, 1.1) * r * 0.16,
                r,
            )

        # Les doigts du front. Une nappe qui s'etale ne s'arrete pas sur
        # une ligne nette : son bord se fend en langues inegales. C'est
        # ce qui manquait le plus a la fin — sans eux la masse finit en
        # galet lisse.
        for k in range(11):
            f_ = k / 10
            pousse_k = 1 + bruit(k * 7.9, 0.0) * 0.30
            av = (expansion * 700 + plein * 760) * pousse_k
            trav = (f_ - 0.5) * (expansion * 740 + plein * 1180)
            r = (10 + expansion * 96 + plein * 190) * (0.8 + abs(bruit(k * 4.2, 0.0)) * 0.5)
            out[f"doigt{k}"] = (
                CX + DIR[0] * av - DIR[1] * trav + bruit(k * 2.6, t, 1.4) * r * 0.2,
                CY + DIR[1] * av + DIR[0] * trav + bruit(k * 5.8, t, 1.2) * r * 0.2,
                r,
            )

    return out


# ── Le contour ─────────────────────────────────────────────────────
def champ(noy, xs, ys):
    """Le champ de metaballes, etire dans le sens du mouvement.

    Un noyau rond qui se deplace vite se lit comme une bille. Un noyau
    allonge dans sa direction se lit comme du liquide : c'est le flou de
    mouvement, mais dans la forme elle-meme. Chaque noyau porte donc sa
    vitesse, et devient une ellipse d'autant plus longue qu'il va vite.
    """
    f = np.zeros((len(ys), len(xs)))
    X, Y = np.meshgrid(xs, ys)
    for (x, y, r, vx, vy) in noy:
        v = math.hypot(vx, vy)
        dx, dy = X - x, Y - y
        if v > 1e-3:
            ux, uy = vx / v, vy / v
            k = etirement(v)                    # l'allongement suit la vitesse
            le_long = (dx * ux + dy * uy) / k
            en_travers = -dx * uy + dy * ux
            d2 = le_long * le_long + en_travers * en_travers
        else:
            d2 = dx * dx + dy * dy
        np.maximum(d2, 1e-6, out=d2)
        f += (r * r) / d2
    return f


def contours(f, xs, ys, niveau=ISO):
    """Marching squares : les boucles fermees d'un niveau du champ."""
    b = f >= niveau
    segs = []

    def interp(p1, p2, v1, v2):
        t = (niveau - v1) / (v2 - v1) if v2 != v1 else 0.5
        t = min(1.0, max(0.0, t))
        return (p1[0] + (p2[0] - p1[0]) * t, p1[1] + (p2[1] - p1[1]) * t)

    ny, nx = f.shape
    for j in range(ny - 1):
        for i in range(nx - 1):
            c = (b[j, i] << 3) | (b[j, i + 1] << 2) | (b[j + 1, i + 1] << 1) | b[j + 1, i]
            if c == 0 or c == 15:
                continue
            p00 = (xs[i], ys[j]); p10 = (xs[i + 1], ys[j])
            p11 = (xs[i + 1], ys[j + 1]); p01 = (xs[i], ys[j + 1])
            v00, v10, v11, v01 = f[j, i], f[j, i + 1], f[j + 1, i + 1], f[j + 1, i]
            haut = interp(p00, p10, v00, v10)
            droite = interp(p10, p11, v10, v11)
            bas = interp(p01, p11, v01, v11)
            gauche = interp(p00, p01, v00, v01)
            table = {
                1: [(gauche, bas)], 2: [(bas, droite)], 3: [(gauche, droite)],
                4: [(droite, haut)], 5: [(gauche, haut), (bas, droite)],
                6: [(bas, haut)], 7: [(gauche, haut)], 8: [(haut, gauche)],
                9: [(haut, bas)], 10: [(haut, droite), (bas, gauche)],
                11: [(haut, droite)], 12: [(droite, gauche)], 13: [(droite, bas)],
                14: [(bas, gauche)],
            }
            segs.extend(table[c])

    # On raboute les segments par leurs extremites.
    cle = lambda p: (round(p[0], 3), round(p[1], 3))
    depuis = {}
    for a, z in segs:
        depuis.setdefault(cle(a), []).append((a, z))
    boucles, vus = [], set()
    for a, z in segs:
        if cle(a) in vus:
            continue
        boucle, cur, garde = [a], (a, z), 0
        while garde < 20000:
            garde += 1
            vus.add(cle(cur[0]))
            boucle.append(cur[1])
            suite = depuis.get(cle(cur[1]))
            if not suite:
                break
            nxt = next((s for s in suite if cle(s[0]) not in vus), None)
            if nxt is None:
                break
            cur = nxt
        if len(boucle) > 6:
            boucles.append(boucle)
    return boucles


def simplifie(pts, eps):
    """Douglas-Peucker sur une chaine OUVERTE.

    Sur une boucle fermee il s'effondre : ses deux extremites sont le
    meme point, la droite de reference est degeneree et toutes les
    distances valent zero. Une boucle doit donc etre coupee en deux
    avant d'arriver ici — voir `trace`.
    """
    if len(pts) < 4:
        return pts
    def recurse(a, b):
        if b <= a + 1:
            return []
        (x1, y1), (x2, y2) = pts[a], pts[b]
        dx, dy = x2 - x1, y2 - y1
        norme = math.hypot(dx, dy) or 1
        pire, idx = 0.0, a
        for k in range(a + 1, b):
            x, y = pts[k]
            d = abs(dy * x - dx * y + x2 * y1 - y2 * x1) / norme
            if d > pire:
                pire, idx = d, k
        if pire <= eps:
            return []
        return recurse(a, idx) + [idx] + recurse(idx, b)
    gardes = [0] + recurse(0, len(pts) - 1) + [len(pts) - 1]
    return [pts[i] for i in gardes]


def trace(boucle, eps=2.2):
    """Une boucle fermee, lissee en cubiques (Catmull-Rom converti)."""
    pts = list(boucle)
    if len(pts) > 3 and math.dist(pts[0], pts[-1]) < 1e-6:
        pts = pts[:-1]
    if len(pts) < 8:
        return ""
    # On coupe la boucle au point le plus eloigne du depart, on
    # simplifie les deux arcs separement, puis on les recolle.
    d0 = max(range(len(pts)), key=lambda k: math.dist(pts[0], pts[k]))
    a = simplifie(pts[:d0 + 1], eps)
    b = simplifie(pts[d0:] + [pts[0]], eps)
    pts = a[:-1] + b[:-1]
    n = len(pts)
    if n < 3:
        return ""
    # Coordonnees RELATIVES : les ecarts d'un point au suivant sont des
    # petits nombres. Le fichier pese deux fois moins, pour le meme
    # dessin — et soixante-douze images, ca compte.
    def m(v):
        s = f"{v:.1f}".rstrip("0").rstrip(".")
        return "0" if s in ("", "-0") else s
    d = f"M{m(pts[0][0])},{m(pts[0][1])}"
    cx, cy = pts[0]
    for i in range(n):
        p0 = pts[(i - 1) % n]; p1 = pts[i]; p2 = pts[(i + 1) % n]; p3 = pts[(i + 2) % n]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += (f"c{m(c1[0] - cx)},{m(c1[1] - cy)} {m(c2[0] - cx)},{m(c2[1] - cy)}"
              f" {m(p2[0] - cx)},{m(p2[1] - cy)}")
        cx, cy = p2
    return d + "z"


def etendue(noy):
    """La boite de la silhouette, en unites : largeur, hauteur, aire."""
    x0, y0, x1, y1 = cadre(noy)
    n = 150
    xs = np.linspace(x0, x1, n); ys = np.linspace(y0, y1, n)
    f = champ(noy, xs, ys) >= ISO
    if not f.any():
        return 0.0, 0.0, 0.0
    cols = np.where(f.any(axis=0))[0]; lignes = np.where(f.any(axis=1))[0]
    pas = (x1 - x0) / (n - 1)
    return ((cols[-1] - cols[0] + 1) * pas,
            (lignes[-1] - lignes[0] + 1) * pas,
            float(f.sum()) * pas * pas)


def apercu(noy, largeur=78, hauteur=32, fenetre=None):
    """Dessine la silhouette en caracteres : la seule facon de la voir ici.

    `fenetre` impose une echelle commune : sans elle chaque image est
    cadree sur elle-meme et on ne peut plus comparer deux instants.
    """
    if fenetre:
        x0, y0, x1, y1 = fenetre
    else:
        x0, y0, x1, y1 = cadre(noy)
    xs = np.linspace(x0, x1, largeur)
    # Un caractere est deux fois plus haut que large : on corrige, sinon
    # une forme ronde parait ecrasee et on regle le mauvais probleme.
    ys = np.linspace(y0, y1, hauteur)
    f = champ(noy, xs, ys)
    return "\n".join("".join("#" if v >= ISO else ("." if v >= ISO * 0.45 else " ") for v in ligne)
                     for ligne in f)


def cadre(noy):
    """La fenetre de calcul suit la matiere.

    Une grille fixe est inutilisable ici : la forme passe de trente
    unites a plus de mille. A resolution fixe, le depart tient sur cinq
    cellules et n'a plus de silhouette. On echantillonne donc la boite
    englobante des noyaux — la precision reste proportionnee a chaque
    image — en la bornant a ce qu'on verra de toute facon.
    """
    # L'etirement compte dans l'encombrement : un noyau rapide occupe
    # plus de place que son rayon.
    etendu = [(x, y, r * (1.3 + etirement(math.hypot(vx, vy))))
              for (x, y, r, vx, vy) in noy]
    x0 = min(x - r for (x, _, r) in etendu)
    x1 = max(x + r for (x, _, r) in etendu)
    y0 = min(y - r for (_, y, r) in etendu)
    y1 = max(y + r for (_, y, r) in etendu)
    x0 = max(x0, -MARGE); y0 = max(y0, -MARGE)
    x1 = min(x1, BOITE + MARGE); y1 = min(y1, BOITE + MARGE)
    # Toujours un carre : un contour ne doit pas dependre du sens.
    cote = max(x1 - x0, y1 - y0, 40.0)
    mx, my = (x0 + x1) / 2, (y0 + y1) / 2
    return mx - cote / 2, my - cote / 2, mx + cote / 2, my + cote / 2


def main():
    traces, coeurs, mesures = [], [], []

    for i in range(IMAGES):
        t = i / (IMAGES - 1)
        noy = noyaux(t)
        x0, y0, x1, y1 = cadre(noy)
        xs = np.linspace(x0, x1, GRILLE)
        ys = np.linspace(y0, y1, GRILLE)
        pas = (x1 - x0) / (GRILLE - 1)
        f = champ(noy, xs, ys)
        # On ferme le champ sur les bords : une forme qui sort de la
        # grille doit quand meme donner une boucle fermee.
        f[0, :] = f[-1, :] = f[:, 0] = f[:, -1] = 0.0
        boucles = contours(f, xs, ys)
        # On jette les boucles trop petites pour se voir : elles coutent
        # autant de courbes qu'une grosse et ne dessinent rien.
        seuil = pas * 5
        boucles = [b for b in boucles
                   if max(p[0] for p in b) - min(p[0] for p in b) > seuil
                   or max(p[1] for p in b) - min(p[1] for p in b) > seuil]
        boucles.sort(key=len, reverse=True)
        # Le seuil de simplification suit la maille : on garde la meme
        # finesse de silhouette a toutes les echelles.
        d = "".join(trace(b, pas * 0.95) for b in boucles[:10] if len(b) > 8)
        traces.append(d)

        # Le coeur : le meme champ, vu a un niveau plus haut. Moins
        # precis — c'est une ombre interieure, pas une silhouette.
        if COEUR_DE <= i <= COEUR_A:
            cb = contours(f, xs, ys, ISO_COEUR)
            cb = [b for b in cb
                  if max(p[0] for p in b) - min(p[0] for p in b) > pas * 7
                  or max(p[1] for p in b) - min(p[1] for p in b) > pas * 7]
            cb.sort(key=len, reverse=True)
            coeurs.append("".join(trace(b, pas * 3.4) for b in cb[:4] if len(b) > 8))
        else:
            coeurs.append("")
        pts = d.count("c")
        mesures.append((len(boucles), pts, int(x1 - x0)))

    entete = ('/**\n'
              " * L'evasion, image par image.\n"
              ' *\n'
              ' * Genere par design-demos/forge-evasion.py — ne pas modifier a la\n'
              " * main. Chaque entree est la silhouette de la matiere a une image\n"
              f' * de la sequence, dans un repere de {int(BOITE)} par {int(BOITE)} centre en\n'
              f' * ({int(CX)}, {int(CY)}). {IMAGES} images, de la compression au plein.\n'
              ' */\n')
    corps = ("export const EVASION = [\n" + "".join(f'  "{d}",\n' for d in traces) + "];\n\n"
             + "/** Le coeur : la ou la matiere est epaisse. Vide une fois tout couvert. */\n"
             + "export const COEUR = [\n" + "".join(f'  "{d}",\n' for d in coeurs) + "];\n")
    with open(SORTIE, "w") as fh:
        fh.write(entete + corps)

    poids = len(entete + corps)
    print(f"{IMAGES} images ecrites dans {SORTIE} — {poids // 1024} ko bruts")
    print("image  boucles  courbes  largeur du cadre")
    for i in (0, 8, 16, 22, 28, 36, 44, 52, 60, 71):
        b, c, l = mesures[i]
        print(f"  {i:>3}      {b:>3}      {c:>4}         {l:>6}")

    if "--mesures" in sys.argv:
        print("\nimage    largeur   hauteur      aire")
        for i in range(0, IMAGES, 3):
            l, h, a = etendue(noyaux(i / (IMAGES - 1)))
            print(f"  {i:>3}     {l:>7.0f}   {h:>7.0f}   {a:>8.0f}")

    if "--apercu" in sys.argv:
        proche = (CX - 150, CY - 150, CX + 150, CY + 150)
        loin = (CX - 950, CY - 950, CX + 950, CY + 950)
        for i, f in ((0, proche), (9, proche), (15, proche), (20, proche),
                     (26, proche), (32, loin), (40, loin), (50, loin), (62, loin)):
            l, h, _ = etendue(noyaux(i / (IMAGES - 1)))
            vue = "300 unites" if f is proche else "1900 unites"
            print(f"\n── image {i} ({i / (IMAGES - 1):.2f}) — {l:.0f} x {h:.0f} unites, fenetre {vue} " + "─" * 12)
            print(apercu(noyaux(i / (IMAGES - 1)), 78, 30, f))


main()
