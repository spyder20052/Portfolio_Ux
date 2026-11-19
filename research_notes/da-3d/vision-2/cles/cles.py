# Images de principe des directions, rendues avec les modèles validés (perso, zém, flamboyant, palmier, lampadaire).
# blender -b --factory-startup --python-exit-code 1 -P cles.py -- <direction: plan|planete|course> <sortie.png> [echantillons]
import bpy, sys, math, mathutils
from mathutils import Vector
A = sys.argv[sys.argv.index('--') + 1:]
DIR, SORTIE = A[0], A[1]
ECH = int(A[2]) if len(A) > 2 else 64
SIEGE_Y = float(A[3]) if len(A) > 3 else 0.42
SIEGE_Z = float(A[4]) if len(A) > 4 else 0.12
M = '/Users/kspynel/TEK3/Project/Portfolio/design-demos/studio-3d/public/monde/'
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def importe(nom, pos=(0, 0, 0), rot=0, ech=1.0):
    avant = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=M + nom + '.glb')
    neufs = [o for o in bpy.data.objects if o not in avant]
    racine = bpy.data.objects.new(nom, None); sc.collection.objects.link(racine)
    for o in neufs:
        if o.parent is None: o.parent = racine
    racine.location = pos; racine.rotation_euler = (0, 0, rot); racine.scale = (ech, ech, ech)
    return racine, neufs

def matiere(nom, couleur, rugo=0.9, bruit=0.0):
    m = bpy.data.materials.new(nom); m.use_nodes = True
    n = m.node_tree.nodes; b = n['Principled BSDF']
    b.inputs['Base Color'].default_value = (*couleur, 1); b.inputs['Roughness'].default_value = rugo
    if bruit:
        t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 40
        r = n.new('ShaderNodeMix'); r.data_type = 'RGBA'
        r.inputs['Factor'].default_value = bruit
        r.inputs['A'].default_value = (*couleur, 1); r.inputs['B'].default_value = tuple(c * 0.86 for c in couleur) + (1,)
        m.node_tree.links.new(t.outputs['Fac'], r.inputs['Factor'])
        m.node_tree.links.new(r.outputs['Result'], b.inputs['Base Color'])
    return m

def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)

def plan_sol(taille, couleur, z=0, bruit=0.25):
    bpy.ops.mesh.primitive_plane_add(size=taille, location=(0, 0, z))
    o = bpy.context.object; o.data.materials.append(matiere('sol', srgb(couleur), 0.95, bruit)); return o

def pose_perso(action, image, pos, rot):
    r, neufs = importe('perso-anime', pos, rot)
    arm = next(o for o in neufs if o.type == 'ARMATURE')
    arm.animation_data_create(); arm.animation_data.action = bpy.data.actions[action]
    sc.frame_set(image)
    return r

def soleil(elev, azim, force=4.0, couleur='#ffd9a8', angle=2.5):
    l = bpy.data.lights.new('soleil', 'SUN'); l.energy = force; l.color = srgb(couleur); l.angle = math.radians(angle)
    o = bpy.data.objects.new('soleil', l); sc.collection.objects.link(o)
    o.rotation_euler = (math.radians(90 - elev), 0, math.radians(azim)); return o

def ciel(haut, bas, force=1.0, brume=0.0):
    w = bpy.data.worlds.new('ciel'); sc.world = w; w.use_nodes = True
    n = w.node_tree.nodes; bg = n['Background']; bg.inputs['Strength'].default_value = force
    tc = n.new('ShaderNodeTexCoord'); sep = n.new('ShaderNodeSeparateXYZ'); rmp = n.new('ShaderNodeValToRGB')
    rmp.color_ramp.elements[0].color = (*srgb(bas), 1); rmp.color_ramp.elements[1].color = (*srgb(haut), 1)
    rmp.color_ramp.elements[0].position = 0.0; rmp.color_ramp.elements[1].position = 0.45
    L = w.node_tree.links
    # dégradé à l'écran : bas de l'image → haut (vue fixe, images de principe)
    L.new(tc.outputs['Window'], sep.inputs[0])
    mp = n.new('ShaderNodeMapRange'); mp.inputs['From Min'].default_value = 0.35; mp.inputs['From Max'].default_value = 1.0
    L.new(sep.outputs['Y'], mp.inputs['Value']); L.new(mp.outputs['Result'], rmp.inputs[0]); L.new(rmp.outputs[0], bg.inputs[0])
    if brume:
        # une boîte de brume limitée à la scène (une brume du monde entier éteint le ciel)
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 25, 6)); b = bpy.context.object; b.scale = (90, 80, 12)
        mv = bpy.data.materials.new('brume'); mv.use_nodes = True; nv = mv.node_tree.nodes
        nv.remove(nv['Principled BSDF']); vs = nv.new('ShaderNodeVolumePrincipled')
        vs.inputs['Density'].default_value = brume; vs.inputs['Color'].default_value = (*srgb(bas), 1)
        mv.node_tree.links.new(vs.outputs[0], nv['Material Output'].inputs['Volume']); b.data.materials.append(mv)

def camera(pos, cible, focale=50, flou=None):
    c = bpy.data.cameras.new('cam'); c.lens = focale
    o = bpy.data.objects.new('cam', c); sc.collection.objects.link(o); sc.camera = o
    o.location = pos; d = Vector(cible) - Vector(pos); o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    if flou: c.dof.use_dof = True; c.dof.focus_distance = d.length; c.dof.aperture_fstop = flou
    return o

# ---------- les trois mises en scène
if DIR == 'plan':
    # plan-séquence, premier tableau : à hauteur d'homme, fin d'après-midi, contre-jour doré ; la gauche reste libre pour le titre
    plan_sol(120, '#d9c6ad')
    importe('flamboyant', (-2.6, 8.5, 0), 0.6)
    importe('zem', (-0.2, 3.6, 0), math.radians(-150))
    importe('lampadaire', (4.6, 10.5, 0), math.radians(200))
    importe('palmier', (9.5, 19, 0), 0.3, 1.1)
    importe('palmier', (13, 24, 0), 1.2, 0.9)
    importe('palmier', (-13, 24, 0), 2.2, 1.0)
    pose_perso('Idle_Loop', 12, (2.6, -0.5, 0), math.radians(15))
    soleil(11, 145, 6.0, '#ffc488')
    ciel('#a9c6c4', '#f2cfa0', 1.0, 0.004)
    camera((4.5, -6.6, 1.05), (0.6, 4, 1.9), 40, 4.0)
elif DIR == 'planete':
    R = 11.0
    bpy.ops.mesh.primitive_uv_sphere_add(radius=R, segments=160, ring_count=80, location=(0, 0, -R))
    s_ = bpy.context.object; bpy.ops.object.shade_smooth(); s_.data.materials.append(matiere('astre', srgb('#dcc9ae'), 0.95, 0.3))
    # une venelle pavée qui fait le tour de l'astre
    bpy.ops.mesh.primitive_torus_add(major_radius=R * math.sin(math.radians(24)), minor_radius=0.9, major_segments=160, minor_segments=24,
        location=(0, 0, -R + R * math.cos(math.radians(24)) - 0.62))
    t_ = bpy.context.object; t_.scale = (1, 1, 0.75); bpy.ops.object.shade_smooth(); t_.data.materials.append(matiere('venelle', srgb('#8f8a83'), 0.85, 0.3))
    def sur(nom, lat, lon, rot=0, ech=1.0):
        n = Vector((math.sin(math.radians(lat)) * math.cos(math.radians(lon)), math.sin(math.radians(lat)) * math.sin(math.radians(lon)), math.cos(math.radians(lat))))
        r, _ = importe(nom, tuple(n * R + Vector((0, 0, -R))), 0, ech)
        q = Vector((0, 0, 1)).rotation_difference(n); r.rotation_mode = 'QUATERNION'
        r.rotation_quaternion = q @ mathutils.Quaternion((0, 0, 1), rot); return r
    import random; random.seed(4)
    for lon in range(0, 360, 40):
        sur('flamboyant', 36 + random.uniform(-3, 4), lon + random.uniform(-6, 6), random.uniform(0, 6), random.uniform(0.55, 0.7))
    for lon in range(20, 380, 40):
        sur('palmier', 31 + random.uniform(-2, 2), lon + random.uniform(-5, 5), random.uniform(0, 6), random.uniform(0.6, 0.75))
    for lon in range(0, 360, 60):
        sur('lampadaire', 18.5, lon + 15, math.radians(lon + 15) + math.pi)
    sur('zem', 12, 255, math.radians(350))
    r = pose_perso('Idle_Loop', 12, (0, 0, 0), 0)
    n = Vector((math.sin(math.radians(13)) * math.cos(math.radians(287)), math.sin(math.radians(13)) * math.sin(math.radians(287)), math.cos(math.radians(13))))
    r.location = n * R + Vector((0, 0, -R)); r.rotation_mode = 'QUATERNION'
    r.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(n) @ mathutils.Quaternion((0, 0, 1), math.radians(30))
    soleil(30, 130, 4.5, '#ffd2a0')
    ciel('#a8c8cb', '#f3e1c7', 1.0)
    camera((0, -50, 40.0), (0, 0, -3.0), 62)
elif DIR == 'course':
    plan_sol(200, '#d6c9b5')
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 40, 0.01)); route = bpy.context.object
    route.scale = (7, 100, 1); route.data.materials.append(matiere('route', srgb('#5b5651'), 0.8, 0.2))
    for x in (-3.6, 3.6):
        bpy.ops.mesh.primitive_cube_add(size=1, location=(x, 40, 0.07)); b = bpy.context.object
        b.scale = (0.22, 100, 0.14); b.data.materials.append(matiere('bordure', srgb('#f1e8d8'), 0.9))
    for y in (6, 18, 31, 44, 58):
        importe('flamboyant', (-7, y, 0), y * 0.3, 0.9 + (y % 3) * 0.08)
        importe('palmier', (7.2, y + 6, 0), y * 0.5, 1.0)
        importe('lampadaire', (4.3, y + 2, 0), math.radians(90))
    z, zn = importe('zem', (0.9, 2.0, 0), math.radians(90))
    bpy.context.view_layer.update()
    pts = [o.matrix_world @ Vector(c) for o in zn if o.type == 'MESH' for c in o.bound_box]
    lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts))); hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    print('ZEM', lo, hi)
    p = pose_perso('Driving_Loop', 8, ((lo.x + hi.x) / 2, lo.y + (hi.y - lo.y) * SIEGE_Y, (hi.z - lo.z) * SIEGE_Z), math.radians(200))
    soleil(12, 200, 4.6, '#ffc98e')
    ciel('#a9c3c0', '#f2d2a8', 1.0, 0.003)
    camera((3.4, -2.6, 1.9), (0.2, 9, 0.8), 32)
# ---------- rendu
sc.render.engine = 'BLENDER_EEVEE_NEXT' if 'BLENDER_EEVEE_NEXT' in [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items] else 'BLENDER_EEVEE'
ee = sc.eevee; ee.taa_render_samples = ECH
for k, v in (('use_raytracing', True), ('use_shadows', True), ('use_gtao', True)):
    if hasattr(ee, k): setattr(ee, k, v)
if hasattr(ee, 'shadow_ray_count'): ee.shadow_ray_count = 2
sc.view_settings.view_transform = 'AgX'
try: sc.view_settings.look = 'AgX - Medium High Contrast'
except Exception: pass
sc.render.resolution_x, sc.render.resolution_y = 1600, 900
sc.render.filepath = SORTIE
bpy.ops.render.render(write_still=True)
print('ÉCRIT', SORTIE)
