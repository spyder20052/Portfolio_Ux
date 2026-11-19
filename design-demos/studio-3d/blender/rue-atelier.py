"""Modèle la façade, les voisines et le mobilier de la rue dans le repère de l'îlot.

blender -b --python-exit-code 1 -P rue-atelier.py -- /dossier/de/sortie
Les coordonnées sont en mètres. La profondeur Blender +Y correspond à -Z dans Three.js.
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from maquette import *

atelier = section("Maison-atelier")
x, y = 0.25, 7.55
volume(atelier, creme, x, y, 5.3, 5.71, 3.65)
for z in (0.06, 2.69, 5.47):
    bloc(atelier, craie, x, y + 1.76, z, 5.44, 3.70, 0.20, 0.04)
facade(atelier, creme, x - 1.91, y, 0.25, 1.42, 5.23, 0.38)
claustra(atelier, x - 2.43, y - 0.056, 0.40, 3, 15)
for u in (-1.19, 2.36):
    facade(atelier, creme, x + u, y, 0.25, 0.40, 5.23, 0.48)
baie(atelier, x + 0.65, y + 0.12, 0.31, 3.15, 2.31, vantaux=3, fond=verre, traverse=False)
facade(atelier, interieur, x + 0.65, y + 1.05, 0.34, 3.26, 2.39, 0.18)
for u in (-0.95, 2.25):
    bloc(atelier, bois_sombre, x + u, y + 0.59, 0.33, 0.15, 0.99, 2.30, 0.028)
bloc(atelier, bois, x + 0.65, y + 0.64, 0.32, 3.22, 0.88, 0.08)
bloc(atelier, bois_sombre, x + 0.65, y + 0.58, 0.43, 2.78, 0.45, 0.26, 0.041)
bloc(atelier, bois, x + 0.65, y + 0.58, 0.68, 2.84, 0.50, 0.068, 0.025)
facade(atelier, bois_sombre, x + 0.65, y + 0.04, 0.28, 3.19, 0.16, 0.24)
for u in (-0.32, 0.65, 1.62):
    facade(atelier, metal, x + u, y + 0.39, 2.43, 0.37, 0.089, 0.22, 0.029)
    facade(atelier, verre_chaud, x + u, y + 0.37, 2.43, 0.28, 0.032, 0.052, 0.012)
baie(atelier, x + 0.42, y + 0.13, 3.00, 2.58, 2.38, vantaux=2)
facade(atelier, bois_sombre, x + 1.87, y + 0.14, 2.96, 0.86, 2.43)
lamelles(atelier, x + 1.87, y + 0.03, 2.96, 0.84, 2.43)
parterre(atelier, x + 0.65, y + 0.12, 3.15, 0.53, z=2.88, haut=0.22)
parterre(atelier, x, y + 0.40, 4.5, 0.49, z=5.91)
for u in (-1.91, 1.91):
    lamelles(atelier, x + u, y + 0.04, 5.91, 1.43, 0.89)
    facade(atelier, bois_sombre, x + u, y + 0.04, 6.79, 1.51, 0.095, 0.11)
pergola(atelier, x + 0.2, y + 1.02, 5.91)
bloc(atelier, creme, x - 1.22, y + 3.0, 5.91, 1.45, 1.0, 1.18, 0.055)
bloc(atelier, craie, x - 1.22, y + 3.0, 7.07, 1.62, 1.13, 0.126, 0.044)
lamelles(atelier, x - 1.21, y + 2.45, 5.94, 0.74, 1.02, 0.10)
bloc(atelier, bois_sombre, x + 1.31, y + 2.72, 5.92, 1.49, 0.46, 0.29, 0.043)
bloc(atelier, craie, x + 1.31, y + 2.70, 6.17, 1.52, 0.51, 0.15, 0.07)

for x, y, couleur, nom in ((-5.15, 8.05, sauge, "Voisine sauge"), (5.75, 8.38, creme, "Voisine crème")):
    zone = section(nom)
    volume(zone, couleur, x, y, 4.50, 4.63, 3.27)
    for z in (0.07, 2.29, 4.40):
        facade(zone, craie, x, y - 0.029, z, 4.52, 0.19, 0.32)
    for u in (-1.95, -0.40, 1.92):
        facade(zone, couleur, x + u, y, 0.18, 0.55, 4.22, 0.28)
    baie(zone, x - 1.11, y + 0.15, 0.24, 1.22, 1.94)
    baie(zone, x - 1.11, y + 0.09, 2.53, 1.22, 1.75)
    bloc(zone, craie, x - 1.11, y - 0.27, 2.38, 1.47, 0.79, 0.15, 0.042)
    parterre(zone, x - 1.11, y - 0.47, 1.37, 0.37, z=2.53, haut=0.24)
    facade(zone, couleur, x + 0.75, y + 0.06, 0.26, 1.75, 4.18, 0.3)
    for z in (0.74, 2.93):
        volet(zone, x + 0.68, y - 0.045, z, 1.22, 0.91)
        facade(zone, craie, x + 0.68, y - 0.09, z - 0.09, 1.37, 0.08, 0.25)
    for u in (-2.10, 2.10):
        bloc(zone, couleur, x + u, y + 1.59, 4.82, 0.15, 3.36, 0.28, 0.03)
    facade(zone, couleur, x, y - 0.07, 4.82, 4.37, 0.28, 0.18)
    if couleur == creme:
        for u in (-0.95, 0, 0.95):
            a, b = x + u, y + 1.35
            for du in (-0.30, 0.30):
                pattes = [(a + du - 0.033, b + dy, 4.82 + dz)
                          for dy, dz in ((0.06, 0), (1.08, 0), (1.08, 0.47), (0.06, 0.20))]
                extrusion(zone, metal, pattes, [(i + 0.066, j, k) for i, j, k in pattes], 0.008)
            p = [(a - 0.41, b, 5.01), (a + 0.41, b, 5.01), (a + 0.41, b + 1.16, 5.37), (a - 0.41, b + 1.16, 5.37)]
            extrusion(zone, metal, p, [(i, j, k + 0.045) for i, j, k in p], 0.012)
            for i in range(3):
                for j in range(5):
                    xx, yy = a - 0.38 + i * 0.256, j * 0.226 + 0.021
                    polygone(zone, solaire, [(xx + dx, b + yy + dy, 5.059 + (yy + dy) * 0.31)
                                              for dx, dy in ((0, 0), (0.242, 0), (0.242, 0.21), (0, 0.21))],
                             [(0, 1, 2, 3)], 0)

muret = section("Mur sur rue")
for gauche, droite in [(-7.85, -0.66), (1.17, 8.02)]:
    centre = (gauche + droite) / 2
    facade(muret, creme, centre, 6.35, 0, droite - gauche, 0.79, 0.32, 0.047)
    facade(muret, craie, centre, 6.31, 0.77, droite - gauche + 0.08, 0.095, 0.40, 0.036)
    for x in (gauche, droite):
        facade(muret, creme, x, 6.24, 0, 0.29, 1.15, 0.51, 0.047)
        facade(muret, craie, x, 6.20, 1.13, 0.37, 0.10, 0.57, 0.045)
for x in (-5.71, -2.09, 2.79, 6.12):
    parterre(muret, x, 6.05, 1.73, 0.43, haut=0.22)

portail = section("Portail")
facade(portail, bois_sombre, 0.25, 6.51, 0.093, 1.58, 0.98, 0.13)
lamelles(portail, 0.25, 6.44, 0.095, 1.58, 0.98, 0.103)
facade(portail, metal, 0.84, 6.37, 0.52, 0.053, 0.22, 0.055, 0.012)

mobilier = section("Mobilier")
for u in (-0.84, 0.84):
    bloc(mobilier, creme, -4.15 + u, -2.44, 0, 0.21, 0.51, 0.44, 0.044)
    bloc(mobilier, metal, -4.15 + u, -2.25, 0.40, 0.071, 0.07, 0.47, 0.012)
for i in range(4):
    bloc(mobilier, bois, -4.15, -2.63 + 0.135 * i, 0.44, 2.11, 0.119, 0.061, 0.021)
for i in range(3):
    facade(mobilier, bois, -4.15, -2.31, 0.59 + i * 0.112, 2.11, 0.094, 0.058, 0.017)
parterre(mobilier, 4.14, -2.47, 1.61, 0.65, haut=0.37)

kiosque = section("Kiosque")
bache = section("Bâche")
x, y = 6.15, -2.55
bloc(kiosque, brique, x, y, 0, 1.94, 1.44, 0.20, 0.05)
for u in (-0.89, 0.89):
    bloc(kiosque, creme, x + u, y, 0.19, 0.16, 1.39, 2.02, 0.039)
bloc(kiosque, creme, x, y + 0.59, 0.19, 1.68, 0.15, 2.02, 0.04)
bloc(kiosque, craie, x, y + 0.02, 2.18, 2.03, 1.52, 0.17, 0.072)
facade(kiosque, bois_sombre, x, y - 0.64, 0.19, 1.67, 0.77, 0.29, 0.027)
lamelles(kiosque, x, y - 0.68, 0.21, 1.66, 0.72, 0.111)
bloc(kiosque, bois, x, y - 0.59, 0.94, 1.91, 0.53, 0.107, 0.038)
for h in (1.24, 1.61):
    bloc(kiosque, bois, x, y + 0.42, h, 1.66, 0.29, 0.068, 0.023)
    for i in range(4):
        u = x - 0.48 + i * 0.27 + hasard.uniform(-0.06, 0.06)
        bloc(kiosque, (toile, brique, craie, sauge)[i], u, y + 0.41, h + 0.065,
             0.14, 0.12, hasard.uniform(0.115, 0.24), 0.028)
for u in (-0.98, 0.98):
    profil = [(x + u - 0.027, y + du, z)
              for du, z in ((-0.51, 1.39), (-1.55, 1.90), (-1.54, 1.97), (-0.49, 1.47))]
    extrusion(kiosque, bois_sombre, profil, [(a + 0.054, b, c) for a, b, c in profil], 0.012)
bloc(kiosque, bois_sombre, x, y - 1.54, 1.92, 1.96, 0.043, 0.044, 0.011)
sx, sy = 5.26, -3.55
contour = [(sx + 0.24 * cos(i * pi / 8), sy + 0.23 * sin(i * pi / 8)) for i in range(16)]
extrusion(kiosque, bois, [(a, b, 0.50) for a, b in contour], [(a, b, 0.57) for a, b in contour], 0.028)
for u in (-1, 1):
    for v in (-1, 1):
        jointure = [(-0.032, -0.032), (0.032, -0.032), (0.032, 0.032), (-0.032, 0.032)]
        extrusion(kiosque, bois_sombre, [(sx + u * 0.18 + a, sy + v * 0.18 + b, 0) for a, b in jointure],
                  [(sx + u * 0.12 + a, sy + v * 0.12 + b, 0.51) for a, b in jointure], 0.012)

# Une nappe tendue sur la traverse et fixée au linteau, avec deux plis et un ourlet libre.
for rang in range(12):
    for colonne in range(18):
        sommets = []
        for j, i in ((rang, colonne), (rang + 1, colonne), (rang + 1, colonne + 1), (rang, colonne + 1)):
            u, v = i / 18, j / 12
            db = 0.94 * min(v / 0.89, 1.0) + 0.035 * max(0, (v - 0.89) / 0.11)
            h = 2.19 - 0.24 * v - 0.075 * sin(pi * min(v / 0.89, 1)) * sin(pi * u)
            h += (0.012 + v * 0.014) * sin(u * pi * 4.0) * sin(pi * v / 2)
            h -= 0.105 * max(0, (v - 0.89) / 0.11)
            sommets.append((x + (u - 0.5) * 2.03, y - 0.61 - db, h))
        polygone(bache, ourlet if rang >= 11 else toile, sommets, [(0, 1, 2, 3)], 0)


for (zone, matiere, biseau), (positions, contours) in lots.items():
    objet = mesh(zone, matiere.name, matiere, positions, contours)
    if zone == bache:
        maillage = bmesh.new()
        maillage.from_mesh(objet.data)
        bmesh.ops.remove_doubles(maillage, verts=maillage.verts, dist=0.00001)
        maillage.to_mesh(objet.data)
        maillage.free()
        for poly in objet.data.polygons:
            poly.use_smooth = True
    if biseau:
        mod = objet.modifiers.new("Arêtes adoucies", "BEVEL")
        mod.width = biseau
        mod.segments = 2 if biseau >= 0.05 else 1
        mod.limit_method = "ANGLE"
        mod.harden_normals = True
        normales = objet.modifiers.new("Normales de face", "WEIGHTED_NORMAL")
        normales.keep_sharp = True

# Les tirages sont des textures de projets du portfolio, posées dans chacun des trois cadres de vitrine.
for index, nom in enumerate(("ma-campagne", "competition", "hack-snack")):
    image = bpy.data.images.load(str(studio / "public" / "affiches" / "fil" / (nom + ".webp")))
    w, h = image.size
    image.scale(round(w * 160 / h), 160)
    image.pack()
    largeur = min(0.54, 0.78 * w / h)
    x = 0.9 + (index - 1) * 0.97
    z = 1.17 + (index % 2) * 0.11
    matiere = mat(nom, "faf2e4", emission=0.12)
    shader = matiere.node_tree.nodes.get("Principled BSDF")
    tex = matiere.node_tree.nodes.new("ShaderNodeTexImage")
    tex.image = image
    matiere.node_tree.links.new(tex.outputs["Color"], shader.inputs["Base Color"])
    matiere.node_tree.links.new(tex.outputs["Color"], shader.inputs["Emission Color"])
    bordures = [(-largeur / 2 - 0.054, -0.054), (largeur / 2 + 0.054, -0.054),
                (largeur / 2 + 0.054, 0.834), (-largeur / 2 - 0.054, 0.834)]
    mesh(atelier, "Cadre " + nom, craie, [(x + dx, 8.559, z + dz) for dx, dz in bordures], [(0, 1, 2, 3)])
    positions = [(x + dx, 8.554, z + dz) for dx, dz in ((-largeur / 2, 0), (largeur / 2, 0),
                                                      (largeur / 2, 0.78), (-largeur / 2, 0.78))]
    cadre = mesh(atelier, nom, matiere, positions, [(0, 1, 2, 3)])
    uv = cadre.data.uv_layers.new()
    for i, coord in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))):
        uv.data[i].uv = coord

for zone, nom in ((portail, "Portail_coulissant"), (bache, "Bache_kiosque")):
    parent = bpy.data.objects.new(nom, None)
    collections[zone].objects.link(parent)
    for objet in collections[zone].objects:
        if objet != parent:
            objet.parent = parent

bpy.context.scene.unit_settings.system = "METRIC"
for ecran in bpy.data.screens:
    for zone in ecran.areas:
        if zone.type != "VIEW_3D":
            continue
        vue = zone.spaces.active
        vue.shading.color_type = "MATERIAL"
        vue.overlay.show_floor = vue.overlay.show_axis_x = vue.overlay.show_axis_y = False
        vue.region_3d.view_location = (0.1, 4.6, 2.6)
        vue.region_3d.view_distance = 22.0
        vue.region_3d.view_rotation = Vector((7.0, -20.0, 10.0)).to_track_quat("Z", "Y")

bpy.ops.wm.save_as_mainfile(filepath=str(sortie / "rue-atelier.blend"), compress=True)

# Le fichier de travail garde ses pièces, le GLB réunit les appels de dessin par matériau.
par_matiere = defaultdict(list)
for objet in bpy.context.scene.objects:
    if objet.type != "MESH":
        continue
    bpy.context.view_layer.objects.active = objet
    for mod in list(objet.modifiers):
        bpy.ops.object.modifier_apply(modifier=mod.name)
    par_matiere[objet.parent, objet.data.materials[0]].append(objet)
for objets in par_matiere.values():
    if len(objets) < 2:
        continue
    bpy.ops.object.select_all(action="DESELECT")
    bpy.context.view_layer.objects.active = objets[0]
    for objet in objets:
        objet.select_set(True)
    bpy.ops.object.join()

bpy.ops.export_scene.gltf(filepath=str(sortie / "rue-atelier-web.glb"), export_format="GLB",
                          export_apply=True, export_image_format="JPEG", export_jpeg_quality=70,
                          export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=10,
                          export_draco_position_quantization=11, export_draco_normal_quantization=8)
