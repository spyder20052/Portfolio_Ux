"""Version web d'un modèle déjà allégé : textures réduites, relief retiré, maillage plus compressé.

blender -b <modele.blend> -P reduit.py -- <sortie.glb> [taille=512] [qualite=82] [faces=N] [qpos=13] [qnorm=10] [qtex=11] [anims=A,B,C]

Leçon du 20/12 : à la distance de jeu, la carte de relief (normal map) ne se voit pas, elle pesait
0,5 Mo sur l'îlot. La couleur en 512 px suffit pour un objet qui occupe moins de 300 px à l'écran.
Essayé et écarté le 20/12 : retirer les normales (recalculées dans la page, le réservoir du zém se facette :
elles gardent la rondeur du maillage complet) et réduire le flamboyant en reprenant ses normales (la texture
glisse aux coutures, comme sur le personnage). Pour gagner encore, passer ensuite par resserre.py.
Avec anims=..., ne garde que ces animations (personnage) et retire les pistes des doigts.
"""
import bpy, sys, os, re

args = sys.argv[sys.argv.index('--') + 1:]
SORTIE = args[0]
opts = dict(a.split('=', 1) for a in args[1:])
TAILLE = int(opts.get('taille', 512))
QUALITE = int(opts.get('qualite', 82))
ANIMS = opts.get('anims', '').split(',') if opts.get('anims') else None
FACES = int(opts.get('faces', 0))
QPOS = int(opts.get('qpos', 13))
QNORM = int(opts.get('qnorm', 10))
QTEX = int(opts.get('qtex', 11))

# 1. matières : couleur réduite, relief débranché
vues = set()
for m in bpy.data.materials:
    if not m.use_nodes:
        continue
    nt = m.node_tree
    a_retirer = set()
    for n in nt.nodes:
        if n.type == 'NORMAL_MAP':
            a_retirer.add(n.name)
            for l in n.inputs['Color'].links:
                a_retirer.add(l.from_node.name)
    for nom in a_retirer:
        nt.nodes.remove(nt.nodes[nom])
    for n in nt.nodes:
        if n.type == 'TEX_IMAGE' and n.image and n.image.name not in vues:
            vues.add(n.image.name)
            im = n.image
            if max(im.size) > TAILLE:
                im.scale(TAILLE, TAILLE)

# 1 bis. personnage : la pose détendue des doigts, lue dans la première animation gardée, avant
# qu'on retire leurs pistes. Sans elle, les mains restent à plat, doigts écartés, en griffe.
POSE_DOIGTS = {}
if ANIMS:
    src = bpy.data.actions.get(ANIMS[0])
    for lay in getattr(src, 'layers', []):
        for st in lay.strips:
            for cb in st.channelbags:
                for fc in cb.fcurves:
                    m = re.match(r'pose\.bones\["([^"]+)"\]\.rotation_quaternion', fc.data_path)
                    if m and re.search(r'(thumb|index|middle|ring|pinky)_0', m.group(1)):
                        q = POSE_DOIGTS.setdefault(m.group(1), [1.0, 0.0, 0.0, 0.0])
                        q[fc.array_index] = fc.evaluate(fc.range()[0])

# 2. personnage : seulement les animations utiles, sans les doigts
if ANIMS:
    DOIGT = re.compile(r'(thumb|index|middle|ring|pinky)_0')
    arm = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]
    for t in list(arm.animation_data.nla_tracks):
        if t.name not in ANIMS:
            arm.animation_data.nla_tracks.remove(t)
    for act in list(bpy.data.actions):
        if act.name not in ANIMS:
            bpy.data.actions.remove(act)
            continue
        paquets = []
        if getattr(act, 'layers', None):
            for lay in act.layers:
                for st in lay.strips:
                    for cb in st.channelbags:
                        paquets.append(cb.fcurves)
        elif hasattr(act, 'fcurves'):
            paquets.append(act.fcurves)
        for fcs in paquets:
            for fc in [f for f in fcs if DOIGT.search(f.data_path)]:
                fcs.remove(fc)

# 2 bis. personnage : les doigts fondus dans la main (invisibles à cette distance), leurs os supprimés.
# L'exporteur garde une piste par os et par canal : 30 os de doigts pesaient ~110 Ko d'en-tête pour 6 animations.
if ANIMS:
    arm = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]
    corps = [o for o in bpy.data.objects if o.type == 'MESH'][0]
    doigts = [b.name for b in arm.data.bones if DOIGT.search(b.name + '_0') or DOIGT.search(b.name)]
    # figer la pose détendue dans le maillage : seuls les doigts bougent, le reste du squelette est au repos
    if POSE_DOIGTS:
        ad = arm.animation_data
        muets = [(t, t.mute) for t in ad.nla_tracks]
        for t, _ in muets: t.mute = True
        ad.action = None
        for pb in arm.pose.bones:
            pb.rotation_mode = 'QUATERNION'
            pb.location = (0, 0, 0); pb.scale = (1, 1, 1)
            pb.rotation_quaternion = POSE_DOIGTS.get(pb.name, (1, 0, 0, 0))
        bpy.context.view_layer.update()
        mod = next(m for m in corps.modifiers if m.type == 'ARMATURE')
        bpy.context.view_layer.objects.active = corps
        bpy.ops.object.modifier_apply(modifier=mod.name)
        nouveau = corps.modifiers.new('Armature', 'ARMATURE'); nouveau.object = arm
        for pb in arm.pose.bones:
            pb.rotation_quaternion = (1, 0, 0, 0)
        for t, m in muets: t.mute = m
        print('pose des doigts figée', len(POSE_DOIGTS))
    for nom in doigts:
        vg = corps.vertex_groups.get(nom)
        if not vg:
            continue
        main = corps.vertex_groups.get('hand_' + nom[-1])
        for v in corps.data.vertices:
            for g in v.groups:
                if g.group == vg.index and g.weight > 0:
                    main.add([v.index], g.weight, 'ADD')
        corps.vertex_groups.remove(vg)
    bpy.context.view_layer.objects.active = arm
    arm.hide_set(False)
    bpy.ops.object.mode_set(mode='EDIT')
    for nom in doigts:
        eb = arm.data.edit_bones.get(nom)
        if eb:
            arm.data.edit_bones.remove(eb)
    bpy.ops.object.mode_set(mode='OBJECT')
    for act in bpy.data.actions:
        for lay in act.layers:
            for st in lay.strips:
                for cb in st.channelbags:
                    for fc in [f for f in cb.fcurves if any(f'"{n}"' in f.data_path for n in doigts)]:
                        cb.fcurves.remove(fc)
    print('doigts retirés', len(doigts))

# 3. moins de triangles : à la distance de jeu, 50 000 faces ne se voient pas
if FACES:
    for o in [o for o in bpy.data.objects if o.type == 'MESH']:
        n = len(o.data.polygons)
        if n <= FACES:
            continue
        bpy.context.view_layer.objects.active = o
        mod = o.modifiers.new('moins', 'DECIMATE')
        mod.ratio = FACES / n
        mod.use_collapse_triangulate = True
        while o.modifiers[0] != mod:
            bpy.ops.object.modifier_move_up(modifier=mod.name)
        bpy.ops.object.modifier_apply(modifier=mod.name)
        # la réduction rend les faces plates : on relisse, sinon le feuillage devient facetté
        o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))
        o.data.update()
        print('faces', o.name, n, '->', len(o.data.polygons))

# 4. export : Draco plus serré (précision largement suffisante à l'échelle de l'îlot)
bpy.ops.object.select_all(action='DESELECT')
for o in bpy.data.objects:
    if o.type in ('ARMATURE', 'MESH'):
        o.hide_set(False)
        o.select_set(True)
anim = bool(ANIMS)
bpy.ops.export_scene.gltf(
    filepath=SORTIE, export_format='GLB', use_selection=True,
    export_animations=anim, export_animation_mode='NLA_TRACKS', export_nla_strips_merged_animation_name='',
    # sans échantillonnage forcé : seules les pistes animées partent (pas les 65 os × 3, doigts compris),
    # les pistes constantes gardent une clé (constant ne veut pas dire au repos : sinon les bras partent en croix)
    export_optimize_animation_size=True, export_optimize_animation_keep_anim_armature=True,
    export_force_sampling=False, export_frame_step=2,
    export_image_format='WEBP', export_image_quality=QUALITE,
    export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=10,
    export_draco_position_quantization=QPOS, export_draco_normal_quantization=QNORM,
    export_draco_texcoord_quantization=QTEX, export_draco_generic_quantization=10)
print('OK', SORTIE, os.path.getsize(SORTIE) // 1024, 'Ko')
