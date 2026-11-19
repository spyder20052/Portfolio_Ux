# Le quartier de l'ouverture : la maison-atelier de Spynel, sa rue de Cotonou, en maquette d'argile.
# Lancer : blender -b --factory-startup --python blender/quartier.py -- <sortie.glb>
# Unités : mètres, Z vers le haut (l'export glTF passe en Y vers le haut).
import bpy, bmesh, math, random, sys
from mathutils import Vector, Matrix

random.seed(7)
SORTIE = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else '/tmp/quartier.glb'
ICI = __file__.rsplit('/', 1)[0]

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# ── Matières : un nom par matière, la couleur d'argile ; three.js les reprend par leur nom ──
TEINTES = {
    'socle': '#d8c6ab', 'pave': '#b7ab9b', 'trottoir': '#d3c9b9', 'bordure': '#ebe3d5', 'sable': '#e2cda5',
    'enduit': '#efe6d6', 'blanc': '#f7f2e9', 'olive': '#a6a47b', 'beige': '#dccbb0', 'brique': '#b5623d',
    'metal': '#34302c', 'bois': '#a06e47', 'terrazzo': '#e8e0d2', 'parquet': '#c38f5e', 'gris': '#b6b1a9',
    'moquette': '#b0503b', 'vitre': '#a9bcc0', 'tronc': '#9a8467', 'palme': '#7b9850', 'noix': '#8a6a3d',
    'lampe': '#fff1cf', 'panneau': '#3d4a5c', 'bache': '#3f6fa8', 'pot': '#c27a52', 'terre': '#8c6a4f',
}
def hexa(h):
    h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
MAT = {}
for nom, h in TEINTES.items():
    m = bpy.data.materials.new(nom); m.use_nodes = True
    bsdf = m.node_tree.nodes['Principled BSDF']
    r, g, b = hexa(h); bsdf.inputs['Base Color'].default_value = (r ** 2.2, g ** 2.2, b ** 2.2, 1)
    bsdf.inputs['Roughness'].default_value = 0.85
    MAT[nom] = m

COLL = {}
def collection(nom):
    if nom not in COLL:
        c = bpy.data.collections.new(nom); scene.collection.children.link(c); COLL[nom] = c
    return COLL[nom]

def range_(obj, coll):
    for c in obj.users_collection: c.objects.unlink(obj)
    collection(coll).objects.link(obj)
    return obj

def biseau(obj, largeur=0.02, segments=2):
    if largeur <= 0: return obj
    mod = obj.modifiers.new('biseau', 'BEVEL'); mod.width = largeur; mod.segments = segments
    mod.limit_method = 'ANGLE'; mod.angle_limit = math.radians(40)
    return obj

def boite(nom, taille, centre, mat, b=0.02, seg=2, coll='maison', rot=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=centre, rotation=(0, 0, rot))
    o = bpy.context.object; o.name = nom; o.scale = taille
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    o.data.materials.append(MAT[mat]); biseau(o, b, seg)
    return range_(o, coll)

def cylindre(nom, r, h, centre, mat, n=16, r2=None, coll='rue', b=0.0):
    bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=r, radius2=r if r2 is None else r2, depth=h, location=centre)
    o = bpy.context.object; o.name = nom; o.data.materials.append(MAT[mat]); biseau(o, b, 1)
    return range_(o, coll)

def joint(objs, nom):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    for o in objs:
        bpy.context.view_layer.objects.active = o
        for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join(); objs[0].name = nom
    return objs[0]

def creuse(obj, outil):
    mod = obj.modifiers.new('creux', 'BOOLEAN'); mod.operation = 'DIFFERENCE'; mod.object = outil; mod.solver = 'EXACT'
    bpy.context.view_layer.objects.active = obj; bpy.ops.object.modifier_apply(modifier='creux')
    bpy.data.objects.remove(outil)

def plaque_arrondie(nom, lx, ly, rayon, z0, z1, mat, coll, b=0.12):
    """Une dalle aux coins arrondis (le socle de la maquette, une bordure, un bac)."""
    bm = bmesh.new(); pts = []
    for cx, cy, a0 in ((lx / 2 - rayon, ly / 2 - rayon, 0), (-lx / 2 + rayon, ly / 2 - rayon, 90),
                       (-lx / 2 + rayon, -ly / 2 + rayon, 180), (lx / 2 - rayon, -ly / 2 + rayon, 270)):
        for i in range(9):
            a = math.radians(a0 + i * 90 / 8); pts.append((cx + rayon * math.cos(a), cy + rayon * math.sin(a)))
    bas = [bm.verts.new((x, y, z0)) for x, y in pts]
    haut = [bm.verts.new((x, y, z1)) for x, y in pts]
    bm.faces.new(list(reversed(bas))); bm.faces.new(haut)
    for i in range(len(pts)):
        j = (i + 1) % len(pts); bm.faces.new((bas[i], bas[j], haut[j], haut[i]))
    me = bpy.data.meshes.new(nom); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(nom, me); scene.collection.objects.link(o); o.data.materials.append(MAT[mat])
    biseau(o, b, 3)
    return range_(o, coll)

# ══ Le socle de la maquette et la rue ══════════════════════════════════════
X0, X1, Y0, Y1 = -20, 20, -15, 19
plaque_arrondie('socle', X1 - X0, Y1 - Y0, 3.2, -1.4, -0.02, 'socle', 'sol', b=0.18).location = ((X0 + X1) / 2, (Y0 + Y1) / 2, 0)
# La chaussée en pavés autobloquants (le motif est dessiné par la matière « pave »).
boite('chaussee', (X1 - X0 - 1.2, 6, 0.06), (0, -6, -0.01), 'pave', b=0.0, coll='sol')
for nom, y0, y1 in (('trottoir_nord', -3, -1), ('trottoir_sud', -11.6, -9)):
    boite(nom, (X1 - X0 - 1.2, y1 - y0, 0.16), (0, (y0 + y1) / 2, 0.06), 'trottoir', b=0.015, coll='sol')
for nom, y in (('bordure_n', -3.05), ('bordure_s', -8.95)):
    boite(nom, (X1 - X0 - 1.2, 0.14, 0.2), (0, y, 0.08), 'bordure', b=0.03, coll='sol')
# Les parcelles en sable, derrière les murs.
boite('sable_nord', (X1 - X0 - 1.2, Y1 - 0.6 + 1, 0.04), (0, (Y1 - 0.6 - 1) / 2, -0.0), 'sable', b=0.0, coll='sol')
boite('sable_sud', (X1 - X0 - 1.2, 2.8, 0.04), (0, -13.1, 0.0), 'sable', b=0.0, coll='sol')

# ══ Le claustra : un bloc de terre cuite, répété en panneaux ═════════════════
def bloc_claustra():
    """Un bloc de 20 × 20 × 10 cm, ajouré en quatre-feuilles : le motif des façades de Cotonou."""
    bpy.ops.mesh.primitive_cube_add(size=1); b = bpy.context.object; b.scale = (0.19, 0.1, 0.19)
    bpy.ops.object.transform_apply(scale=True)
    for dx, dz in ((-0.047, 0.047), (0.047, 0.047), (-0.047, -0.047), (0.047, -0.047)):
        bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.036, depth=0.3, location=(dx, 0, dz), rotation=(math.pi / 2, 0, 0))
        creuse(b, bpy.context.object)
    biseau(b, 0.006, 1); bpy.context.view_layer.objects.active = b; bpy.ops.object.modifier_apply(modifier='biseau')
    b.data.materials.append(MAT['brique']); b.name = 'bloc_claustra'
    return b
BLOC = bloc_claustra(); range_(BLOC, 'modeles')

def panneau_claustra(nom, nx, nz, origine, rot=0.0, coll='maison'):
    """Un panneau de nx × nz blocs. Le fichier ne garde que sa place (un repère) : three.js y pose les blocs
    en instances d'un seul bloc modèle, ce qui évite d'écrire des milliers de blocs dans le fichier."""
    e = bpy.data.objects.new(f'claustra_{coll}_{nom}', None); e.empty_display_type = 'CUBE'
    e.location = origine; e.rotation_euler = (0, 0, rot); e['nx'] = nx; e['nz'] = nz
    scene.collection.objects.link(e)
    return range_(e, 'claustras')

# ══ La maison-atelier : R+3 et toit-terrasse, ouverte en coupe vers la rue ══════
HX0, HX1, HY0, HY1 = -3.5, 3.5, 3.0, 11.0  # emprise
H = 3.3  # hauteur d'étage
SOLS = ['terrazzo', 'parquet', 'gris', 'moquette']
CAGE = -1.4  # la cage d'escalier, côté ouest, de HX0 à CAGE
for n in range(5):
    z = n * H
    # Dalle, avec son nez d'enduit blanc.
    boite(f'dalle_{n}', (HX1 - HX0 + 0.3, HY1 - HY0 + 0.3, 0.32), ((HX0 + HX1) / 2, (HY0 + HY1) / 2, z - 0.16 + (0.32 if n == 0 else 0)), 'blanc', b=0.025)
    if n < 4:
        boite(f'sol_{n}', (HX1 - CAGE - 0.25, HY1 - HY0 - 0.25, 0.03), ((CAGE + HX1) / 2 + 0.05, (HY0 + HY1) / 2 + 0.05, z + (0.33 if n == 0 else 0.015)), SOLS[n], b=0.0)
for n in range(4):
    z = n * H + (0.32 if n == 0 else 0)
    hm = H - (0.32 if n == 0 else 0) - 0.32
    zc = z + hm / 2
    # Murs du fond (nord) et de l'est, avec fenêtres à persiennes sur l'est.
    mur_n = boite(f'mur_nord_{n}', (HX1 - HX0, 0.22, hm), ((HX0 + HX1) / 2, HY1 - 0.11, zc), 'enduit', b=0.01)
    mur_e = boite(f'mur_est_{n}', (0.22, HY1 - HY0, hm), (HX1 - 0.11, (HY0 + HY1) / 2, zc), 'enduit', b=0.01)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(HX1, (HY0 + HY1) / 2 + 0.6, z + 1.55)); f = bpy.context.object; f.scale = (1, 1.5, 1.5)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); creuse(mur_e, f)
    for s in range(9):  # persiennes en bois
        boite(f'persienne_{n}_{s}', (0.06, 1.48, 0.07), (HX1 - 0.02, (HY0 + HY1) / 2 + 0.6, z + 0.9 + s * 0.16), 'bois', b=0.01, rot=0)
    # Mur de la cage d'escalier, avec sa porte, et le claustra en façade de la cage.
    mur_c = boite(f'mur_cage_{n}', (0.18, HY1 - HY0, hm), (CAGE, (HY0 + HY1) / 2, zc), 'enduit', b=0.01)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(CAGE, HY0 + 1.6, z + 1.05)); p = bpy.context.object; p.scale = (0.6, 1.0, 2.1)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); creuse(mur_c, p)
    boite(f'mur_ouest_{n}', (0.22, HY1 - HY0, hm), (HX0 + 0.11, (HY0 + HY1) / 2, zc), 'enduit', b=0.01)
    nx = int((CAGE - HX0 - 0.1) / 0.2); nz = int(hm / 0.2)
    panneau_claustra(f'claustra_cage_{n}', nx, nz, (HX0 + 0.05, HY0 + 0.05, z))
    # L'escalier : une volée droite par étage, contre le mur ouest, avec son garde-corps.
    marches = 18; hauteur = H / marches
    for m in range(marches):
        y = HY1 - 0.6 - m * 0.3 if n % 2 == 0 else HY0 + 0.9 + m * 0.3
        boite(f'marche_{n}_{m}', (CAGE - HX0 - 0.45, 0.3, 0.06), ((HX0 + CAGE) / 2 + 0.02, y, z + (m + 1) * hauteur - 0.03), 'terrazzo', b=0.008, coll='maison')
        boite(f'contremarche_{n}_{m}', (CAGE - HX0 - 0.45, 0.04, hauteur), ((HX0 + CAGE) / 2 + 0.02, y + (0.15 if n % 2 == 0 else -0.15), z + (m + 0.5) * hauteur), 'blanc', b=0.0)
    # Poteaux en façade et bandeau de dalle.
    for px in (CAGE, HX1 - 0.16):
        boite(f'poteau_{n}_{px}', (0.3, 0.3, hm), (px, HY0 + 0.15, zc), 'blanc', b=0.02)
# Le toit-terrasse : acrotère, bardage de bois, pergola métallique, jardinières.
ZT = 4 * H
boite('acrotere_n', (HX1 - HX0 + 0.3, 0.2, 1.0), ((HX0 + HX1) / 2, HY1 + 0.05, ZT + 0.5), 'blanc', b=0.02)
boite('acrotere_e', (0.2, HY1 - HY0 + 0.3, 1.0), (HX1 + 0.05, (HY0 + HY1) / 2, ZT + 0.5), 'blanc', b=0.02)
boite('acrotere_o', (0.2, HY1 - HY0 + 0.3, 1.0), (HX0 - 0.05, (HY0 + HY1) / 2, ZT + 0.5), 'blanc', b=0.02)
for i in range(22):
    boite(f'bardage_{i}', (0.08, 0.06, 0.95), (HX0 + 0.2 + i * 0.32, HY0 - 0.08, ZT + 0.48), 'bois', b=0.01)
boite('lisse_bardage', (HX1 - HX0 + 0.3, 0.1, 0.06), ((HX0 + HX1) / 2, HY0 - 0.06, ZT + 0.98), 'metal', b=0.01)
for px, py in ((-1.2, 4.6), (2.8, 4.6), (-1.2, 9.2), (2.8, 9.2)):
    boite(f'pergola_poteau_{px}_{py}', (0.1, 0.1, 2.6), (px, py, ZT + 1.3), 'metal', b=0.01)
for py in (4.6, 9.2):
    boite(f'pergola_poutre_{py}', (4.4, 0.12, 0.18), (0.8, py, ZT + 2.62), 'metal', b=0.01)
for i in range(13):
    boite(f'pergola_lame_{i}', (0.06, 5.2, 0.14), (-1.25 + i * 0.34, 6.9, ZT + 2.78), 'metal', b=0.005)
for i, (bx, by, bl) in enumerate(((-2.3, 3.6, 2.2), (1.6, 3.6, 3.4), (3.0, 7.0, 3.0))):
    rot = 0 if i < 2 else math.pi / 2
    boite(f'jardiniere_{i}', (bl, 0.55, 0.55), (bx, by, ZT + 0.28), 'bois', b=0.02, rot=rot)
    e = bpy.data.objects.new(f'feuillage_toit_{i}', None); e.empty_display_type = 'SPHERE'
    e.location = (bx, by, ZT + 0.75); e.scale = (bl / 2 if i < 2 else 0.45, 0.45 if i < 2 else bl / 2, 0.45); e['teinte'] = '#6f8d48'
    scene.collection.objects.link(e); range_(e, 'vivant')
boite('transat', (0.7, 1.8, 0.12), (1.8, 7.6, ZT + 0.35), 'bois', b=0.02, rot=math.radians(-8))
boite('transat_dos', (0.7, 0.12, 0.7), (1.85, 8.45, ZT + 0.6), 'bois', b=0.02, rot=math.radians(-8))

# ══ La clôture de la parcelle : mur enduit, claustra, portail coulissant ═══════
MURY = -1.0
for nom, xa, xb in (('mur_rue_o', -6, -1.9), ('mur_rue_e', 1.9, 6)):
    boite(nom, (xb - xa, 0.22, 0.7), ((xa + xb) / 2, MURY, 0.35), 'enduit', b=0.02, coll='rue')
    boite(nom + '_chaperon', (xb - xa + 0.06, 0.3, 0.06), ((xa + xb) / 2, MURY, 2.13), 'blanc', b=0.015, coll='rue')
    panneau_claustra(nom + '_claustra', int((xb - xa - 0.2) / 0.2), 7, (xa + 0.1, MURY, 0.7), coll='rue')
    for px in (xa + 0.12, xb - 0.12):
        boite(f'{nom}_pilier_{px}', (0.3, 0.3, 2.3), (px, MURY, 1.15), 'blanc', b=0.02, coll='rue')
for nom, x in (('mur_lat_o', -6.0), ('mur_lat_e', 6.0)):
    boite(nom, (0.22, 13.0, 2.1), (x, MURY + 6.5, 1.05), 'enduit', b=0.02, coll='rue')
boite('mur_fond', (12.0, 0.22, 2.1), (0, 12.5, 1.05), 'enduit', b=0.02, coll='rue')
# Le portail : cadre et barreaux en acier, posé dans son rail.
boite('portail_rail', (3.9, 0.1, 0.04), (0, MURY, 0.02), 'metal', b=0.0, coll='portail')
boite('portail_haut', (3.7, 0.08, 0.08), (0, MURY, 2.0), 'metal', b=0.01, coll='portail')
boite('portail_bas', (3.7, 0.08, 0.1), (0, MURY, 0.1), 'metal', b=0.01, coll='portail')
boite('portail_milieu', (3.7, 0.06, 0.06), (0, MURY, 0.9), 'metal', b=0.01, coll='portail')
for i in range(31):
    boite(f'portail_barreau_{i}', (0.035, 0.035, 1.9), (-1.8 + i * 0.12, MURY, 1.05), 'metal', b=0.0, coll='portail')
for i in range(12):
    boite(f'portail_tole_{i}', (0.28, 0.02, 0.7), (-1.68 + i * 0.307, MURY - 0.02, 0.5), 'metal', b=0.004, coll='portail')
# La cour : dallage, pots et bougainvillier contre le mur.
boite('cour', (11.6, 3.9, 0.05), (0, 1.0, 0.01), 'terrazzo', b=0.0, coll='rue')
for i, (px, py, r) in enumerate(((-4.6, 0.2, 0.32), (4.5, 0.3, 0.38), (2.6, 2.3, 0.26), (-2.9, 2.4, 0.3))):
    cylindre(f'pot_{i}', r, r * 1.6, (px, py, r * 0.8), 'pot', n=20, r2=r * 0.75, coll='rue', b=0.02)
    e = bpy.data.objects.new(f'feuillage_pot_{i}', None); e.empty_display_type = 'SPHERE'
    e.location = (px, py, r * 1.6 + r * 0.9); e.scale = (r * 1.5, r * 1.5, r * 1.4); e['teinte'] = '#6b8a46'
    scene.collection.objects.link(e); range_(e, 'vivant')
for i, x in enumerate((-4.4, 4.2)):
    e = bpy.data.objects.new(f'feuillage_bougainvillier_{i}', None); e.empty_display_type = 'SPHERE'
    e.location = (x, MURY + 0.35, 2.25); e.scale = (1.5, 0.45, 0.6); e['teinte'] = '#c2407a'; e['fleurs'] = 1
    scene.collection.objects.link(e); range_(e, 'vivant')

# ══ Les voisins : des maisons contemporaines, enduits clairs, persiennes, terrasses ═══
def fenetre(nom, cx, cy, z, larg, haut, face, coll):
    """Une baie à persiennes et son tableau, posée sur une façade orientée vers -Y (face='s') ou +X (face='e')."""
    if face == 's':
        boite(nom + '_cadre', (larg + 0.16, 0.08, haut + 0.16), (cx, cy - 0.03, z), 'blanc', b=0.01, coll=coll)
        for s in range(int(haut / 0.14)):
            boite(f'{nom}_lame_{s}', (larg, 0.05, 0.08), (cx, cy - 0.08, z - haut / 2 + 0.07 + s * 0.14), 'bois', b=0.008, coll=coll)
def maison(nom, x0, x1, y0, y1, niveaux, teinte, coll='voisins', retrait=None, panneaux=False):
    hz = niveaux * 3.1
    boite(nom + '_corps', (x1 - x0, y1 - y0, hz), ((x0 + x1) / 2, (y0 + y1) / 2, hz / 2), teinte, b=0.04, coll=coll)
    boite(nom + '_acrotere', (x1 - x0 + 0.12, y1 - y0 + 0.12, 0.25), ((x0 + x1) / 2, (y0 + y1) / 2, hz + 0.12), 'blanc', b=0.02, coll=coll)
    for n in range(niveaux):
        nf = max(1, int((x1 - x0) / 2.6))
        for i in range(nf):
            cx = x0 + (i + 0.5) * (x1 - x0) / nf
            fenetre(f'{nom}_f_{n}_{i}', cx, y0, n * 3.1 + 1.6, 1.1, 1.3, 's', coll)
        boite(f'{nom}_bandeau_{n}', (x1 - x0 + 0.1, 0.12, 0.14), ((x0 + x1) / 2, y0 - 0.04, n * 3.1 + 3.05), 'blanc', b=0.02, coll=coll)
    if retrait:  # un volume en attique, plus clair, avec sa terrasse
        rx0, rx1 = retrait
        boite(nom + '_attique', (rx1 - rx0, (y1 - y0) * 0.55, 2.8), ((rx0 + rx1) / 2, y1 - (y1 - y0) * 0.275, hz + 1.4), 'blanc', b=0.04, coll=coll)
        fenetre(nom + '_attique_f', (rx0 + rx1) / 2, y1 - (y1 - y0) * 0.55, hz + 1.5, 1.6, 1.6, 's', coll)
        for i in range(int((x1 - x0) / 0.14)):
            boite(f'{nom}_gc_{i}', (0.025, 0.025, 0.9), (x0 + 0.1 + i * 0.14, y0 + 0.08, hz + 0.7), 'metal', b=0.0, coll=coll)
        boite(nom + '_gc_main', (x1 - x0, 0.05, 0.05), ((x0 + x1) / 2, y0 + 0.08, hz + 1.15), 'metal', b=0.0, coll=coll)
    if panneaux:
        for i in range(3):
            o = boite(f'{nom}_solaire_{i}', (1.0, 1.6, 0.05), (x0 + 1.4 + i * 1.15, y1 - 1.6, hz + 0.6), 'panneau', b=0.01, coll=coll)
            o.rotation_euler = (math.radians(-18), 0, 0)
    return hz
maison('voisin_ouest', -18.5, -7.5, 1.5, 11.5, 2, 'olive', retrait=(-14, -8.5))
maison('voisin_est', 7.5, 18.5, 0.8, 10.5, 2, 'beige', retrait=(8.5, 14.5), panneaux=True)
maison('fond_ouest', -18.5, -8.0, 13.0, 18.0, 1, 'blanc')
maison('fond_est', 8.0, 18.5, 12.6, 18.0, 2, 'enduit')
for nom, xa, xb in (('cloture_o', -19, -7.2), ('cloture_e', 7.2, 19)):
    boite(nom, (xb - xa, 0.2, 1.8), ((xa + xb) / 2, -1.0, 0.9), 'enduit', b=0.02, coll='voisins')
    boite(nom + '_chaperon', (xb - xa + 0.06, 0.28, 0.06), ((xa + xb) / 2, -1.0, 1.83), 'blanc', b=0.015, coll='voisins')
# De l'autre côté de la rue : un muret, un kiosque à la bâche bleue, un banc.
boite('muret_sud', (36, 0.2, 0.9), (0, -12.2, 0.45), 'enduit', b=0.02, coll='rue')
boite('kiosque', (2.0, 1.5, 2.1), (8.5, -10.6, 1.05 + 0.16), 'blanc', b=0.03, coll='rue')
boite('kiosque_comptoir', (2.1, 0.35, 0.08), (8.5, -9.8, 1.1), 'bois', b=0.015, coll='rue')
boite('kiosque_toit', (2.4, 1.9, 0.12), (8.5, -10.6, 2.36), 'metal', b=0.02, coll='rue')
o = boite('kiosque_bache', (2.4, 1.3, 0.04), (8.5, -9.35, 2.08), 'bache', b=0.01, coll='vivant')
o.rotation_euler = (math.radians(-22), 0, 0)
boite('banc_assise', (1.8, 0.45, 0.06), (5.6, -10.4, 0.62), 'bois', b=0.015, coll='rue')
for dx in (-0.75, 0.75):
    boite(f'banc_pied_{dx}', (0.08, 0.4, 0.45), (5.6 + dx, -10.4, 0.38), 'metal', b=0.005, coll='rue')

# ══ Les lampadaires solaires ═════════════════════════════════════════════════
def lampadaire(nom, x, y):
    parts = [cylindre(nom + '_mat', 0.08, 6.0, (x, y, 3.16), 'metal', n=12, r2=0.05, coll='rue')]
    parts.append(boite(nom + '_bras', (1.1, 0.06, 0.06), (x - 0.5, y, 5.9), 'metal', b=0.0, coll='rue'))
    parts.append(boite(nom + '_tete', (0.6, 0.26, 0.1), (x - 1.05, y, 5.86), 'metal', b=0.02, coll='rue'))
    lam = boite(nom + '_lampe', (0.5, 0.2, 0.02), (x - 1.05, y, 5.8), 'lampe', b=0.0, coll='rue')
    pan = boite(nom + '_panneau', (0.9, 0.6, 0.04), (x, y, 6.35), 'panneau', b=0.01, coll='rue')
    pan.rotation_euler = (math.radians(-25), 0, 0)
    parts.append(boite(nom + '_support', (0.05, 0.05, 0.25), (x, y, 6.2), 'metal', b=0.0, coll='rue'))
lampadaire('lampadaire_portail', 3.4, -2.3)
lampadaire('lampadaire_ouest', -12.0, -2.3)
lampadaire('lampadaire_sud', 13.0, -9.7)

# ══ Les palmiers : tronc annelé, palmes à folioles, régime de noix ══════════════
def palmier(nom, x, y, hauteur, penche=(0.0, 0.0), palmes=13):
    bm = bmesh.new(); anneaux = int(hauteur / 0.22)
    sommet = Vector((x, y, 0))
    for i in range(anneaux):
        t0, t1 = i / anneaux, (i + 1) / anneaux
        c0 = Vector((x + penche[0] * t0 ** 1.6, y + penche[1] * t0 ** 1.6, hauteur * t0))
        c1 = Vector((x + penche[0] * t1 ** 1.6, y + penche[1] * t1 ** 1.6, hauteur * t1))
        r0 = 0.2 - 0.07 * t0; r1 = 0.2 - 0.07 * t1
        res = bmesh.ops.create_cone(bm, cap_ends=False, segments=10, radius1=r0 * 1.06, radius2=r1 * 0.96, depth=(c1 - c0).length * 0.98)
        d = c1 - c0; rot = d.to_track_quat('Z', 'Y').to_matrix().to_4x4()
        bmesh.ops.transform(bm, matrix=Matrix.Translation((c0 + c1) / 2) @ rot, verts=res['verts'])
        sommet = c1
    me = bpy.data.meshes.new(nom + '_tronc'); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(nom + '_tronc', me); scene.collection.objects.link(o); o.data.materials.append(MAT['tronc']); range_(o, 'vivant')
    # Les palmes : un rachis courbé, des folioles qui tombent de part et d'autre.
    bm = bmesh.new()
    for p in range(palmes):
        az = p * 2 * math.pi / palmes + random.uniform(-0.15, 0.15)
        monte = random.uniform(0.25, 0.75); L = random.uniform(2.6, 3.4)
        dirh = Vector((math.cos(az), math.sin(az), 0))
        prev = None; n = 18
        for i in range(n + 1):
            t = i / n
            pos = sommet + dirh * (L * t) + Vector((0, 0, L * (monte * t - (monte + 0.55) * t * t)))
            if i > 0 and i < n:
                lf = 0.75 * math.sin(math.pi * min(1, t * 1.15)) + 0.12
                cote = dirh.cross(Vector((0, 0, 1))).normalized()
                for s in (-1, 1):
                    base = pos
                    bout = pos + cote * s * lf + Vector((0, 0, -0.35 * lf)) + dirh * 0.18 * lf
                    w = 0.055
                    v1 = bm.verts.new(base + dirh * w); v2 = bm.verts.new(base - dirh * w)
                    v3 = bm.verts.new(bout); bm.faces.new((v1, v2, v3))
            if prev is not None:
                a = bm.verts.new(prev + Vector((0, 0, 0.03))); b = bm.verts.new(prev - Vector((0, 0, 0.03)))
                c = bm.verts.new(pos - Vector((0, 0, 0.02))); d = bm.verts.new(pos + Vector((0, 0, 0.02)))
                bm.faces.new((a, b, c, d))
            prev = pos
    me = bpy.data.meshes.new(nom + '_palmes'); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(nom + '_palmes', me); scene.collection.objects.link(o); o.data.materials.append(MAT['palme']); range_(o, 'vivant')
    for i in range(5):
        a = i * 1.3
        bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=6, radius=0.13, location=sommet + Vector((math.cos(a) * 0.2, math.sin(a) * 0.2, -0.25)))
        c = bpy.context.object; c.name = f'{nom}_noix_{i}'; c.data.materials.append(MAT['noix']); range_(c, 'vivant')
palmier('palmier_cour', -3.6, 1.6, 7.5, penche=(-0.6, -0.2))
palmier('palmier_rue', -9.5, -1.9, 8.5, penche=(0.5, -0.4), palmes=14)
palmier('palmier_est', 15.5, -1.9, 7.0, penche=(-0.4, -0.3), palmes=12)

# ══ Le flamboyant : tronc, charpentières, et une canopée plate qui vit dans three.js ═══
def branche(nom, a, b, r0, r1):
    d = Vector(b) - Vector(a)
    bpy.ops.mesh.primitive_cone_add(vertices=10, radius1=r0, radius2=r1, depth=d.length, location=(Vector(a) + Vector(b)) / 2)
    o = bpy.context.object; o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); o.name = nom
    o.data.materials.append(MAT['tronc']); return range_(o, 'vivant')
FX, FY = -6.5, -10.6
branche('flamboyant_tronc', (FX, FY, 0), (FX + 0.2, FY, 2.4), 0.26, 0.2)
for i, (dx, dy, dz) in enumerate(((2.2, 0.6, 1.4), (-2.0, 0.8, 1.6), (0.4, -1.8, 1.3), (0.6, 2.0, 1.8), (-1.2, -1.2, 1.5))):
    branche(f'flamboyant_branche_{i}', (FX + 0.2, FY, 2.3), (FX + 0.2 + dx, FY + dy, 2.3 + dz), 0.15, 0.06)
for i, (dx, dy, dz, s) in enumerate(((0, 0, 4.1, 2.6), (2.0, 0.7, 3.8, 1.7), (-2.0, 0.6, 3.9, 1.8), (0.3, -1.8, 3.7, 1.6), (0.5, 1.9, 3.9, 1.6))):
    e = bpy.data.objects.new(f'feuillage_flamboyant_{i}', None); e.empty_display_type = 'SPHERE'
    e.location = (FX + dx, FY + dy, dz); e.scale = (s, s, s * 0.42); e['teinte'] = '#5f8440'; e['fleurs'] = 0.55
    scene.collection.objects.link(e); range_(e, 'vivant')

# ══ Le nom : les lettres de Mourier, en claustra d'argile, debout devant le portail ═══
police = bpy.data.fonts.load(ICI + '/mourier.otf')
x = -4.3
for i, lettre in enumerate('SPYNEL'):
    cu = bpy.data.curves.new(f'lettre_{i}', 'FONT'); cu.body = lettre; cu.font = police
    cu.size = 1.25; cu.extrude = 0.16; cu.bevel_depth = 0.012; cu.bevel_resolution = 1; cu.align_x = 'LEFT'
    o = bpy.data.objects.new(f'lettre_{i}_{lettre}', cu); scene.collection.objects.link(o)
    o.rotation_euler = (math.pi / 2, 0, 0); o.location = (x, -4.6, 0.0)
    bpy.context.view_layer.update()
    larg = o.dimensions.x
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    bpy.ops.object.convert(target='MESH'); o = bpy.context.object
    o.data.materials.clear(); o.data.materials.append(MAT['brique'])
    # Origine au pied de la lettre : la physique s'en servira pour la faire tomber.
    bpy.ops.object.origin_set(type='ORIGIN_GEOMETRY', center='BOUNDS')
    o.location.z = o.dimensions.z / 2
    range_(o, 'nom'); o.select_set(False)
    x += larg + 0.12
for o in collection('nom').objects:  # recentrer le mot sur le portail
    o.location.x -= (x - 0.12 - (-4.3)) / 2 + (-4.3)

# Les repères pour three.js : l'îlot de départ, la caméra, le soleil.
for nom, loc in (('repere_ilot', (0, -4.0, 0)), ('repere_maison', (0, 7, 7))):
    e = bpy.data.objects.new(nom, None); e.location = loc; scene.collection.objects.link(e); range_(e, 'reperes')

# ══ Fusion par collection et par matière, pour peu d'appels de dessin ══════════════
def fusion(nom_coll):
    objs = [o for o in collection(nom_coll).objects if o.type == 'MESH']
    par_mat = {}
    for o in objs:
        par_mat.setdefault(o.data.materials[0].name if o.data.materials else 'x', []).append(o)
    for m, liste in par_mat.items():
        if len(liste) > 1: joint(liste, f'{nom_coll}_{m}')
        else:
            o = liste[0]; bpy.context.view_layer.objects.active = o
            for mod in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=mod.name)
            o.name = f'{nom_coll}_{m}'
for c in ('sol', 'maison', 'rue', 'voisins', 'portail'):
    fusion(c)
# Les objets vivants gardent chacun leur nœud (vent, bâche), on applique juste leurs modificateurs.
for o in collection('vivant').objects:
    if o.type == 'MESH':
        bpy.context.view_layer.objects.active = o
        for mod in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=mod.name)
for o in scene.objects:
    if o.type == 'MESH':
        bpy.context.view_layer.objects.active = o; o.select_set(True)
        bpy.ops.object.shade_auto_smooth(angle=math.radians(35)) if hasattr(bpy.ops.object, 'shade_auto_smooth') else None
        o.select_set(False)

tris = sum(len(o.data.polygons) for o in scene.objects if o.type == 'MESH')
print('OBJETS', len([o for o in scene.objects if o.type == 'MESH']), 'FACES', tris)
bpy.ops.export_scene.gltf(filepath=SORTIE, export_format='GLB', export_apply=True, export_extras=True,
                          export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6,
                          export_yup=True, export_materials='EXPORT', export_image_format='NONE')
bpy.ops.wm.save_as_mainfile(filepath=SORTIE.replace('.glb', '.blend'))
print('FINI', SORTIE)
