# Plan-séquence, tableau 1 « Le flamboyant » : composition, sol, et lumière cuite dans la texture du sol.
# blender -b --factory-startup --python-exit-code 1 -P blender/tableau1.py -- <dossier-sortie> [taille=2048] [echantillons=160] [apercu]
# Sorties : sol-t1.png (sol + ombres + occlusion, déjà passé par AgX), tableau1.json (positions en repère three.js),
#           apercu-t1.png si « apercu » (rendu EEVEE depuis la caméra, avec Spynel).
# Repère : Blender (x, y, z) → three.js (x, z, -y) ; une rotation autour de Z devient la même rotation autour de Y.
import bpy, sys, math, json, os
from mathutils import Vector

A = sys.argv[sys.argv.index('--') + 1:]
SORTIE = A[0]
TAILLE = int(A[1]) if len(A) > 1 else 2048
ECH = int(A[2]) if len(A) > 2 else 160
APERCU = 'apercu' in A
M = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'monde') + '/'
os.makedirs(SORTIE, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)

# ---------- la composition (repère Blender, mètres)
# Le sujet (Spynel) sur le tiers droit ; derrière lui son zém puis le flamboyant à gauche ; le lampadaire
# ferme le cadre à droite ; des palmiers au loin font l'horizon. La gauche du cadre reste libre pour le texte.
PLACE = {
    'flamboyant': [((-2.6, 8.5), 0.6, 1.0)],
    'zem': [((-0.2, 3.6), math.radians(-150), 1.0)],
    'lampadaire': [((4.6, 10.5), math.radians(200), 1.0)],
    'palmier': [((9.5, 19.0), 0.3, 1.1), ((13.0, 24.0), 1.2, 0.9), ((-13.0, 24.0), 2.2, 1.0),
                # le fond : une ligne de palmiers et deux flamboyants au loin ferment l'horizon
                ((-6.0, 30.0), 0.8, 1.05), ((1.5, 33.0), 2.6, 0.95), ((6.0, 29.0), 4.0, 1.0), ((18.0, 31.0), 5.1, 1.1), ((-19.0, 32.0), 1.7, 0.9)],
}
PLACE['flamboyant'] += [((-12.5, 17.0), 2.4, 0.85), ((15.5, 25.0), 4.4, 0.8)]
PERSO = ((2.6, -0.5), math.radians(15))
CAMERA = {'pos': (4.5, -6.6, 1.05), 'cible': (0.6, 4.0, 1.9), 'focale': 40}
SOLEIL = {'elev': 11, 'azim': 145, 'force': 6.0, 'couleur': '#ffc488'}
FOSSE = {'centre': (-2.6, 8.5), 'r': 2.1}
SOL = {'centre': (1.5, 12.0), 'cote': 46.0}

def importe(nom, pos, rot, ech):
    avant = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=M + nom + '.glb')
    neufs = [o for o in bpy.data.objects if o not in avant]
    racine = bpy.data.objects.new(nom, None); sc.collection.objects.link(racine)
    for o in neufs:
        if o.parent is None: o.parent = racine
    racine.location = (*pos, 0); racine.rotation_euler = (0, 0, rot); racine.scale = (ech,) * 3
    return racine, neufs

for nom, liste in PLACE.items():
    for pos, rot, ech in liste: importe(nom, pos, rot, ech)

# ---------- le sol : dalles de béton clair d'1,2 m, joints fins, grain ; la fosse du flamboyant en couvre-sol
# bordée de crème ; au bord du carré, le sol se fond dans une teinte unie (raccord invisible avec le reste)
bpy.ops.mesh.primitive_plane_add(size=SOL['cote'], location=(*SOL['centre'], 0))
sol = bpy.context.object; sol.name = 'sol'
mat = bpy.data.materials.new('sol'); mat.use_nodes = True
N = mat.node_tree.nodes; L = mat.node_tree.links
bsdf = N['Principled BSDF']; bsdf.inputs['Roughness'].default_value = 0.95
geo = N.new('ShaderNodeNewGeometry')
def noeud(t, **kw):
    n = N.new(t)
    for k, v in kw.items(): setattr(n, k, v)
    return n
def melange(a, b, fac):
    m = noeud('ShaderNodeMix', data_type='RGBA')
    for i, v in ((6, a), (7, b)):
        if isinstance(v, tuple): m.inputs[i].default_value = (*v, 1)
        else: L.new(v, m.inputs[i])
    if isinstance(fac, float): m.inputs[0].default_value = fac
    else: L.new(fac, m.inputs[0])
    return m.outputs[2]
def distance(c):
    v = noeud('ShaderNodeVectorMath', operation='DISTANCE'); v.inputs[1].default_value = (*c, 0)
    sep = noeud('ShaderNodeSeparateXYZ'); L.new(geo.outputs['Position'], sep.inputs[0])
    xy = noeud('ShaderNodeCombineXYZ'); L.new(sep.outputs[0], xy.inputs[0]); L.new(sep.outputs[1], xy.inputs[1])
    L.new(xy.outputs[0], v.inputs[0]); return v.outputs['Value']
def bande(val, a, b):
    m = noeud('ShaderNodeMapRange', clamp=True); L.new(val, m.inputs[0])
    m.inputs[1].default_value = a; m.inputs[2].default_value = b; m.inputs[3].default_value = 0; m.inputs[4].default_value = 1
    return m.outputs[0]

briques = noeud('ShaderNodeTexBrick', offset=0.0, offset_frequency=1, squash=1.0)
L.new(geo.outputs['Position'], briques.inputs['Vector'])
briques.inputs['Scale'].default_value = 1.0
briques.inputs['Mortar Size'].default_value = 0.006
briques.inputs['Mortar Smooth'].default_value = 0.3
briques.inputs['Brick Width'].default_value = 1.2
briques.inputs['Row Height'].default_value = 1.2
briques.inputs['Bias'].default_value = 0.0
briques.inputs['Color1'].default_value = (*srgb('#dccab1'), 1)
briques.inputs['Color2'].default_value = (*srgb('#d3bfa5'), 1)
briques.inputs['Mortar'].default_value = (*srgb('#b8a387'), 1)
grain = noeud('ShaderNodeTexNoise'); grain.inputs['Scale'].default_value = 90; grain.inputs['Detail'].default_value = 6
L.new(geo.outputs['Position'], grain.inputs['Vector'])
taches = noeud('ShaderNodeTexNoise'); taches.inputs['Scale'].default_value = 0.6; taches.inputs['Detail'].default_value = 3
L.new(geo.outputs['Position'], taches.inputs['Vector'])
dalles = melange(briques.outputs['Color'], srgb('#c9b496'), bande(taches.outputs['Fac'], 0.55, 0.85))
dalles = melange(dalles, srgb('#cdb89c'), bande(grain.outputs['Fac'], 0.45, 0.75))

# la fosse : couvre-sol vert olive moucheté, bordure crème de 18 cm
d = distance(FOSSE['centre'])
mouche = noeud('ShaderNodeTexVoronoi'); mouche.inputs['Scale'].default_value = 9
L.new(geo.outputs['Position'], mouche.inputs['Vector'])
vert = melange(srgb('#8a9450'), srgb('#6f7a3d'), bande(mouche.outputs['Distance'], 0.05, 0.4))
vert = melange(vert, srgb('#9aa45c'), bande(grain.outputs['Fac'], 0.5, 0.8))
interieur = noeud('ShaderNodeMath', operation='LESS_THAN'); L.new(d, interieur.inputs[0]); interieur.inputs[1].default_value = FOSSE['r']
bord = noeud('ShaderNodeMath', operation='LESS_THAN'); L.new(d, bord.inputs[0]); bord.inputs[1].default_value = FOSSE['r'] + 0.18
c = melange(dalles, srgb('#efe5d3'), bord.outputs[0])
c = melange(c, vert, interieur.outputs[0])
# fondu vers une teinte unie au bord du carré
dc = distance(SOL['centre'])
c = melange(c, srgb('#d6c3a9'), bande(dc, SOL['cote'] * 0.36, SOL['cote'] * 0.49))
L.new(c, bsdf.inputs['Base Color'])
# la bordure de la fosse est un peu en relief à l'œil : on l'assombrit d'un liseré côté intérieur
sol.data.materials.append(mat)

# ---------- lumière : soleil bas en contre-jour, ciel sauge
l = bpy.data.lights.new('soleil', 'SUN'); l.energy = SOLEIL['force']; l.color = srgb(SOLEIL['couleur']); l.angle = math.radians(2.5)
so = bpy.data.objects.new('soleil', l); sc.collection.objects.link(so)
so.rotation_euler = (math.radians(90 - SOLEIL['elev']), 0, math.radians(SOLEIL['azim']))
w = bpy.data.worlds.new('ciel'); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs['Color'].default_value = (*srgb('#cfc3ad'), 1)
w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.9
sc.view_settings.view_transform = 'AgX'
try: sc.view_settings.look = 'AgX - Medium High Contrast'
except Exception: pass

# ---------- cuisson : toute la lumière (soleil, ciel, rebonds) dans la texture du sol
sc.render.engine = 'CYCLES'
try:
    pr = bpy.context.preferences.addons['cycles'].preferences
    pr.compute_device_type = 'METAL'; pr.get_devices()
    for dv in pr.devices: dv.use = True
    sc.cycles.device = 'GPU'
except Exception as e: print('GPU indisponible', e)
sc.cycles.samples = ECH
sc.cycles.use_denoising = True
img = bpy.data.images.new('sol_cuit', TAILLE, TAILLE, float_buffer=True)
tex = N.new('ShaderNodeTexImage'); tex.image = img
for n in N: n.select = False
tex.select = True; N.active = tex
for o in bpy.data.objects: o.select_set(False)
sol.select_set(True); bpy.context.view_layer.objects.active = sol
bpy.ops.object.bake(type='COMBINED', margin=8, use_clear=True)
img.filepath_raw = os.path.join(SORTIE, 'sol-t1.png'); img.file_format = 'PNG'
img.save_render(os.path.join(SORTIE, 'sol-t1.png'), scene=sc)
print('CUIT', os.path.join(SORTIE, 'sol-t1.png'))

# ---------- positions pour la page (repère three.js)
t3 = lambda p: [round(p[0], 3), round(p[2] if len(p) > 2 else 0, 3), round(-p[1], 3)]
cam_d = Vector(CAMERA['cible']) - Vector(CAMERA['pos'])
el, az = math.radians(SOLEIL['elev']), math.radians(SOLEIL['azim'])
# direction vers le soleil : la lampe Blender éclaire selon -Z local tourné ; on la recalcule depuis son objet
vers_soleil = so.matrix_world.to_quaternion() @ Vector((0, 0, 1))
sortie = {
    'objets': {nom: [{'pos': t3((*p, 0)), 'rot': round(r, 4), 'ech': e} for p, r, e in liste] for nom, liste in PLACE.items()},
    'perso': {'pos': t3((*PERSO[0], 0)), 'rot': round(PERSO[1], 4)},
    'camera': {'pos': t3(CAMERA['pos']), 'cible': t3(CAMERA['cible']), 'fov': round(2 * math.degrees(math.atan(12 / CAMERA['focale'])), 3)},
    'soleil': {'dir': t3(tuple(vers_soleil)), 'couleur': SOLEIL['couleur']},
    'sol': {'centre': t3((*SOL['centre'], 0)), 'cote': SOL['cote']},
}
json.dump(sortie, open(os.path.join(SORTIE, 'tableau1.json'), 'w'), indent=1)
print('JSON', os.path.join(SORTIE, 'tableau1.json'))

# ---------- aperçu : la même image que la page doit donner (EEVEE, avec Spynel)
if APERCU:
    avant = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=M + 'perso-anime.glb')
    neufs = [o for o in bpy.data.objects if o not in avant]
    r = bpy.data.objects.new('perso', None); sc.collection.objects.link(r)
    for o in neufs:
        if o.parent is None: o.parent = r
    r.location = (*PERSO[0], 0); r.rotation_euler = (0, 0, PERSO[1])
    arm = next(o for o in neufs if o.type == 'ARMATURE')
    arm.animation_data_create(); arm.animation_data.action = bpy.data.actions['Idle_Loop']; sc.frame_set(12)
    cd = bpy.data.cameras.new('cam'); cd.lens = CAMERA['focale']
    co = bpy.data.objects.new('cam', cd); sc.collection.objects.link(co); sc.camera = co
    co.location = CAMERA['pos']; co.rotation_euler = cam_d.to_track_quat('-Z', 'Y').to_euler()
    sc.render.engine = 'BLENDER_EEVEE_NEXT' if 'BLENDER_EEVEE_NEXT' in [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items] else 'BLENDER_EEVEE'
    sc.eevee.taa_render_samples = 48
    if hasattr(sc.eevee, 'use_raytracing'): sc.eevee.use_raytracing = True
    sc.render.resolution_x, sc.render.resolution_y = 1600, 900
    sc.render.filepath = os.path.join(SORTIE, 'apercu-t1.png')
    bpy.ops.render.render(write_still=True)
    print('APERCU', sc.render.filepath)
