from collections import defaultdict
from math import cos, pi, sin
from pathlib import Path
from random import Random
import sys

import bmesh
import bpy
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
studio = Path(__file__).resolve().parents[1]
sortie = Path(sys.argv[sys.argv.index("--") + 1])
hasard = Random(85)


def lineaire(v):
    v /= 255
    return v / 12.92 if v < 0.04045 else ((v + 0.055) / 1.055) ** 2.4


def mat(nom, couleur, rugosite=0.86, emission=0):
    m = bpy.data.materials.new(nom)
    m.use_nodes = True
    c = (*[lineaire(int(couleur[i:i + 2], 16)) for i in (0, 2, 4)], 1)
    m.diffuse_color = c
    shader = m.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = c
    shader.inputs["Roughness"].default_value = rugosite
    shader.inputs["Emission Color"].default_value = c
    shader.inputs["Emission Strength"].default_value = emission
    return m


creme = mat("Enduit sable", "d9cbbc")
craie = mat("Chaperons et linteaux", "ebe0cf")
sauge = mat("Enduit sauge", "898d71")
bois = mat("Teck blond", "9b6745")
bois_sombre = mat("Teck ombré", "6d482f")
brique = mat("Claustra terre cuite", "a8593a")
joint = mat("Fond terre cuite", "623c32")
metal = mat("Menuiserie bronze noir", "34312b")
vitre = mat("Vitre de rue", "67716b", 0.42)
verre = mat("Reflet léger de la vitrine", "d8c8ae", 0.26)
verre.surface_render_method = "BLENDED"
verre.node_tree.nodes.get("Principled BSDF").inputs["Alpha"].default_value = 0.085
interieur = mat("Fond de vitrine", "b19166", emission=0.16)
verre_chaud = mat("Lumière de la vitrine", "e4b47e", emission=0.25)
solaire = mat("Cellules photovoltaïques", "445771", 0.51)
ombre_verte = mat("Feuillage ombré", "4d623d")
olive = mat("Feuillage olive", "677948")
feuille = mat("Feuillage clair", "829359")
terre = mat("Terreau", "615142")
toile = mat("Toile indigo délavée", "486485", 0.94)
ourlet = mat("Ourlet indigo", "3b526e", 0.94)

collections = {}
lots = defaultdict(lambda: ([], []))


def section(nom):
    coll = bpy.data.collections.new(nom)
    bpy.context.scene.collection.children.link(coll)
    collections[nom] = coll
    return nom


def polygone(zone, matiere, sommets, faces, biseau):
    positions, contours = lots[zone, matiere, biseau]
    debut = len(positions)
    positions.extend(sommets)
    contours.extend(tuple(debut + i for i in f) for f in faces)


def extrusion(zone, matiere, premier, dernier, biseau):
    n = len(premier)
    faces = [tuple(reversed(range(n))), tuple(range(n, 2 * n))]
    faces.extend((i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n))
    polygone(zone, matiere, premier + dernier, faces, biseau)


def bloc(zone, matiere, x, y, z, largeur, profondeur, hauteur, biseau=0.025, angle=0):
    contour = [(-largeur / 2, -profondeur / 2), (largeur / 2, -profondeur / 2),
               (largeur / 2, profondeur / 2), (-largeur / 2, profondeur / 2)]
    contour = [(x + u * cos(angle) - v * sin(angle), y + u * sin(angle) + v * cos(angle)) for u, v in contour]
    extrusion(zone, matiere, [(u, v, z) for u, v in contour], [(u, v, z + hauteur) for u, v in contour], biseau)


def facade(zone, matiere, x, y, z, largeur, hauteur, profondeur=0.18, biseau=0.025):
    bloc(zone, matiere, x, y + profondeur / 2, z, largeur, profondeur, hauteur, biseau)


def lamelles(zone, x, y, z, largeur, hauteur, pas=0.145):
    n = round(largeur / pas)
    for i in range(n):
        matiere = bois_sombre if i % 5 == 3 else bois
        facade(zone, matiere, x + ((i + 0.5) / n - 0.5) * largeur, y, z, pas * 0.61, hauteur, 0.078, 0.012)


def claustra(zone, x, y, z, colonnes, rangees):
    module = 0.32
    facade(zone, joint, x + colonnes * module / 2, y + 0.155, z, colonnes * module, rangees * module, 0.05)
    for c in range(colonnes + 1):
        facade(zone, brique, x + c * module, y, z, 0.038, rangees * module, 0.12, 0.01)
    for r in range(rangees + 1):
        facade(zone, brique, x + colonnes * module / 2, y, z + r * module - 0.019, colonnes * module, 0.038, 0.12, 0.01)
    for c in range(colonnes):
        for r in range(rangees):
            cx, cz = x + (c + 0.5) * module, z + (r + 0.5) * module
            # Deux arcs croisés relient les coins et laissent quatre ouvertures par carreau.
            for sens in (-1, 1):
                ligne = [(t * 0.145, sens * t * (0.086 + 0.06 * t * t)) for t in (-1, -0.5, 0, 0.5, 1)]
                contour = [(cx + u, cz + v - 0.018) for u, v in ligne]
                contour += [(cx + u, cz + v + 0.018) for u, v in reversed(ligne)]
                extrusion(zone, brique, [(u, y + 0.015, v) for u, v in reversed(contour)],
                          [(u, y + 0.102, v) for u, v in reversed(contour)], 0)


def baie(zone, x, y, z, largeur, hauteur, vantaux=2, fond=vitre, traverse=True):
    facade(zone, fond, x, y + 0.13, z, largeur, hauteur, 0.026, 0.006)
    for i in range(vantaux + 1):
        facade(zone, metal, x + (i / vantaux - 0.5) * largeur, y, z, 0.047, hauteur, 0.14, 0.008)
    for h in (0, hauteur - 0.047):
        facade(zone, metal, x, y, z + h, largeur, 0.047, 0.14, 0.008)
    if traverse:
        facade(zone, metal, x, y, z + hauteur * 0.74, largeur, 0.037, 0.14, 0.008)


def volet(zone, x, y, z, largeur, hauteur):
    facade(zone, bois_sombre, x, y + 0.095, z, largeur, hauteur, biseau=0.018)
    for i in range(8):
        facade(zone, bois, x, y, z + (i + 0.25) * hauteur / 8, largeur - 0.09, hauteur / 13, 0.115, 0.012)
    for u in (-1, 1):
        facade(zone, bois, x + u * (largeur / 2 - 0.026), y - 0.011, z, 0.052, hauteur, 0.135, 0.01)


def volume(zone, matiere, x, y, largeur, hauteur, profondeur):
    for u in (-1, 1):
        bloc(zone, matiere, x + u * (largeur / 2 - 0.12), y + profondeur / 2, 0, 0.24, profondeur, hauteur, 0.055)
    bloc(zone, matiere, x, y + profondeur - 0.19, 0, largeur, 0.38, hauteur, 0.06)
    bloc(zone, craie, x, y + profondeur / 2 - 0.05, hauteur, largeur + 0.14, profondeur + 0.28, 0.19, 0.065)


def parterre(zone, x, y, largeur, profondeur, z=0, haut=0.25):
    bloc(zone, creme, x, y, z, largeur, profondeur, haut, 0.07)
    bloc(zone, terre, x, y, z + haut - 0.018, largeur - 0.14, profondeur - 0.12, 0.025, 0.018)
    pieds = max(3, round(largeur / 0.25))
    for i in range(pieds):
        u = x - largeur / 2 + 0.11 + (largeur - 0.22) * i / (pieds - 1)
        for j, m in enumerate((ombre_verte, olive, feuille)):
            angle = hasard.uniform(0, 6.28)
            h = hasard.uniform(0.19, 0.38)
            v = y + (j - 1) * profondeur * 0.2
            # Feuilles épaisses, nervure centrale relevée, pointes étagées.
            bord = [(0, 0, 0), (h * 0.28, -0.073, h * 0.64), (h * 0.70, -0.047, h * 0.91),
                    (h, 0, h), (h * 0.71, 0.047, h * 0.91), (h * 0.29, 0.073, h * 0.64)]
            points = bord + [(h * 0.45, 0, h * 0.86), (h * 0.43, 0, h * 0.65)]
            sommets = [(u + a * cos(angle) - b * sin(angle), v + a * sin(angle) + b * cos(angle), z + haut + c)
                       for a, b, c in points]
            faces = [(k, (k + 1) % 6, 6) for k in range(6)] + [((k + 1) % 6, k, 7) for k in range(6)]
            polygone(zone, m, sommets, faces, 0)


def pergola(zone, x, y, z):
    for u in (-1.48, 1.48):
        for v in (0, 1.46):
            bloc(zone, bois_sombre, x + u, y + v, z, 0.14, 0.14, 1.47)
    for v in (0, 1.46):
        bloc(zone, bois_sombre, x, y + v, z + 1.40, 3.25, 0.16, 0.16)
    for i in range(10):
        bloc(zone, bois, x - 1.53 + i * 0.34, y + 0.73, z + 1.54, 0.11, 1.91, 0.10, 0.016)
    for u in (-1.48, 1.48):
        for v, sens in ((0.0, 1), (1.46, -1)):
            points = [(x + u - 0.047, y + v + sens * dv, z + h)
                      for dv, h in ((0.03, 1.02), (0.41, 1.39), (0.31, 1.40), (0.02, 1.13))]
            extrusion(zone, bois_sombre, points, [(a + 0.094, b, c) for a, b, c in points], 0.012)


def mesh(zone, nom, matiere, positions, contours):
    data = bpy.data.meshes.new(nom)
    data.from_pydata(positions, [], contours)
    data.update()
    objet = bpy.data.objects.new(nom, data)
    collections[zone].objects.link(objet)
    data.materials.append(matiere)
    return objet


