"""Pose le squelette Quaternius (Universal Animation Library, CC0) sur un personnage généré, et garde ses animations.

blender -b -P squelette.py -- <perso.glb> <UAL1_Standard.glb> <sortie.glb>

Principe : on garde la direction et le roulis de chaque os du squelette Quaternius (les animations restent
justes) et on ne change que les positions et les longueurs, mesurées sur le personnage.
Le personnage est en pose A, le squelette en pose T : on lie en pose A, puis on ramène le maillage en pose T.
"""
import bpy, sys, os, math
import numpy as np
from mathutils import Vector, Matrix

a = sys.argv[sys.argv.index('--') + 1:]
PERSO, UAL, SORTIE = a[0], a[1], a[2]
GARDE = ['Idle_Loop', 'Idle_Talking_Loop', 'Walk_Loop', 'Walk_Formal_Loop', 'Jog_Fwd_Loop', 'Sprint_Loop',
         'Interact', 'PickUp_Table', 'Sitting_Enter', 'Sitting_Idle_Loop', 'Sitting_Exit', 'Push_Loop',
         'Jump_Start', 'Jump_Loop', 'Jump_Land', 'Dance_Loop', 'Driving_Loop', 'Crouch_Idle_Loop']
ECHELLE_DEPLACEMENT = 0.48  # jambes du personnage / jambes du mannequin

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=UAL)
arm = [o for o in bpy.context.scene.objects if o.type == 'ARMATURE'][0]
for o in list(bpy.context.scene.objects):
    if o.type == 'MESH':
        bpy.data.objects.remove(o)
for act in list(bpy.data.actions):
    if act.name not in GARDE:
        bpy.data.actions.remove(act)
bpy.ops.import_scene.gltf(filepath=PERSO)
perso = [o for o in bpy.context.scene.objects if o.type == 'MESH'][0]
perso.name = 'Spynel'
for o in list(bpy.context.scene.objects):
    if o.type == 'EMPTY':
        bpy.data.objects.remove(o)
perso.parent = None

# --- mesures sur le maillage (pose A, devant = -Y, pieds à z = 0)
V = np.array([perso.matrix_world @ v.co for v in perso.data.vertices])
H = V[:, 2].max()
bras = V[(V[:, 0] > 0.17) & (V[:, 2] < 0.88) & (V[:, 2] > 0.45)]
c = bras.mean(0)
_, _, vt = np.linalg.svd(bras - c)
d = vt[0] if vt[0][2] < 0 else -vt[0]          # vers le bas
angle_bras = math.atan2(-d[2], d[0])           # sous l'horizontale
print('angle des bras', round(math.degrees(angle_bras), 1), 'hauteur', round(H, 3))

EP = Vector((0.14, -0.04, 0.905))   # épaule
L_BRAS, L_AVBRAS, L_MAIN = 0.225, 0.165, 0.11
J = {
    'root': ((0, 0, 0), 0.45), 'pelvis': ((0, -0.03, 0.50), 0.06),
    'spine_01': ((0, -0.04, 0.56), 0.11), 'spine_02': ((0, -0.04, 0.67), 0.11),
    'spine_03': ((0, -0.04, 0.78), 0.13), 'neck_01': ((0, -0.04, 0.95), 0.08),
    'Head': ((0, -0.03, 1.03), 0.40),
    'clavicle_l': ((0.02, -0.06, 0.90), 0.12), 'upperarm_l': (tuple(EP), L_BRAS),
    'thigh_l': ((0.085, -0.03, 0.47), 0.17), 'calf_l': ((0.085, -0.03, 0.30), 0.18),
    'foot_l': ((0.085, -0.025, 0.12), 0.175), 'ball_l': ((0.085, -0.17, 0.03), 0.07),
    'ball_leaf_l': ((0.085, -0.24, 0.03), 0.04),
}
for k in list(J):
    if k.endswith('_l'):
        (x, y, z), l = J[k]
        J[k[:-2] + '_r'] = ((-x, y, z), l)

bpy.context.view_layer.objects.active = arm
bpy.ops.object.mode_set(mode='EDIT')
eb = arm.data.edit_bones
ancien = {b.name: (b.head.copy(), b.tail.copy(), b.roll) for b in eb}
def pose_os(nom, tete, longueur):
    b = eb[nom]
    h0, t0, r0 = ancien[nom]
    dirn = (t0 - h0).normalized()
    b.use_connect = False
    b.head = Vector(tete)
    b.tail = Vector(tete) + dirn * longueur
    b.roll = r0
for nom, (t, l) in J.items():
    pose_os(nom, t, l)
for cote, sx in (('l', 1), ('r', -1)):
    ep = Vector((sx * EP.x, EP.y, EP.z))
    pose_os(f'upperarm_{cote}', ep, L_BRAS)
    coude = eb[f'upperarm_{cote}'].tail.copy()
    pose_os(f'lowerarm_{cote}', coude, L_AVBRAS)
    poignet = eb[f'lowerarm_{cote}'].tail.copy()
    h0 = ancien[f'hand_{cote}'][0]
    long_main0 = max((ancien[n][1] - h0).length for n in ancien if n.endswith(f'leaf_{cote}') and
                     any(n.startswith(f) for f in ('index', 'middle', 'ring', 'pinky')))
    s = L_MAIN / long_main0
    for n, (h, t, r) in ancien.items():
        if n == f'hand_{cote}' or (n.endswith(f'_{cote}') and n.split('_')[0] in ('index', 'middle', 'ring', 'pinky', 'thumb')):
            b = eb[n]
            b.use_connect = False
            b.head = poignet + (h - h0) * s
            b.tail = poignet + (t - h0) * s
            b.roll = r
bpy.ops.object.mode_set(mode='OBJECT')

# --- pose A : on abaisse les bras de l'angle mesuré, puis cette pose devient le repos
def bras_en(angle):
    bpy.ops.object.select_all(action='DESELECT')
    arm.select_set(True)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode='POSE')
    for cote, sx in (('l', 1), ('r', -1)):
        pb = arm.pose.bones[f'upperarm_{cote}']
        tete = arm.matrix_world @ pb.head
        rot = Matrix.Rotation(sx * angle, 4, 'Y')  # angle > 0 : le bras descend
        m = Matrix.Translation(tete) @ rot @ Matrix.Translation(-tete)
        pb.matrix = arm.matrix_world.inverted() @ m @ arm.matrix_world @ pb.matrix
        bpy.context.view_layer.update()
    bpy.ops.object.mode_set(mode='OBJECT')

def repos_ici():
    bpy.ops.object.select_all(action='DESELECT')
    arm.select_set(True)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode='POSE')
    bpy.ops.pose.select_all(action='SELECT')
    bpy.ops.pose.armature_apply(selected=False)
    bpy.ops.object.mode_set(mode='OBJECT')

arm.animation_data_clear() if arm.animation_data else None
bras_en(angle_bras)
repos_ici()

# --- liaison : poids calculés sur une copie remaillée (étanche), puis transférés au vrai maillage
proxy = perso.copy(); proxy.data = perso.data.copy(); proxy.name = 'proxy'
bpy.context.scene.collection.objects.link(proxy)
rm = proxy.modifiers.new('remesh', 'REMESH'); rm.mode = 'VOXEL'; rm.voxel_size = 0.012
bpy.context.view_layer.objects.active = proxy
bpy.ops.object.modifier_apply(modifier='remesh')
print('proxy faces', len(proxy.data.polygons))
bpy.ops.object.select_all(action='DESELECT')
proxy.select_set(True); arm.select_set(True)
bpy.context.view_layer.objects.active = arm
bpy.ops.object.parent_set(type='ARMATURE_AUTO')
vg = len(proxy.vertex_groups)
print('groupes sur le proxy', vg)

bpy.ops.object.select_all(action='DESELECT')
perso.select_set(True); arm.select_set(True)
bpy.context.view_layer.objects.active = arm
bpy.ops.object.parent_set(type='ARMATURE_NAME')
dt = perso.modifiers.new('poids', 'DATA_TRANSFER')
dt.object = proxy
dt.use_vert_data = True
dt.data_types_verts = {'VGROUP_WEIGHTS'}
dt.vert_mapping = 'POLYINTERP_NEAREST'
dt.layers_vgroup_select_src = 'ALL'
dt.layers_vgroup_select_dst = 'NAME'
bpy.context.view_layer.objects.active = perso
bpy.ops.object.modifier_move_to_index(modifier='poids', index=0)
bpy.ops.object.modifier_apply(modifier='poids')
bpy.data.objects.remove(proxy)
# tête de figurine : un bloc rigide (sinon les oreilles suivent les épaules)
gH = perso.vertex_groups['Head']; gN = perso.vertex_groups['neck_01']
for v in perso.data.vertices:
    z = (perso.matrix_world @ v.co).z
    if z < 0.95:
        continue
    k = min(1.0, max(0.0, (z - 0.97) / 0.08))
    for g in list(v.groups):
        perso.vertex_groups[g.group].remove([v.index])
    gH.add([v.index], k, 'REPLACE') if k > 0 else None
    gN.add([v.index], 1 - k, 'REPLACE') if k < 1 else None
bpy.ops.object.vertex_group_limit_total(group_select_mode='ALL', limit=4)
bpy.ops.object.vertex_group_normalize_all(lock_active=False)

# --- retour en pose T : le maillage suit, puis la pose T redevient le repos (celui des animations)
bras_en(-angle_bras)
bpy.ops.object.select_all(action='DESELECT')
perso.select_set(True)
bpy.context.view_layer.objects.active = perso
mod = [m for m in perso.modifiers if m.type == 'ARMATURE'][0]
nom_mod = mod.name
bpy.ops.object.modifier_apply(modifier=nom_mod)
repos_ici()
m = perso.modifiers.new('Armature', 'ARMATURE'); m.object = arm

# --- déplacements des animations ramenés à la taille du personnage
for act in bpy.data.actions:
    for fc in getattr(act, 'fcurves', []) or []:
        if fc.data_path.endswith('location'):
            for kp in fc.keyframe_points:
                kp.co[1] *= ECHELLE_DEPLACEMENT
                kp.handle_left[1] *= ECHELLE_DEPLACEMENT
                kp.handle_right[1] *= ECHELLE_DEPLACEMENT
    try:
        for lay in act.layers:
            for st in lay.strips:
                for cb in st.channelbags:
                    for fc in cb.fcurves:
                        if fc.data_path.endswith('location'):
                            for kp in fc.keyframe_points:
                                kp.co[1] *= ECHELLE_DEPLACEMENT
                                kp.handle_left[1] *= ECHELLE_DEPLACEMENT
                                kp.handle_right[1] *= ECHELLE_DEPLACEMENT
    except AttributeError:
        pass
# une piste NLA par animation : c'est ce que l'export glTF lit de façon fiable
if not arm.animation_data:
    arm.animation_data_create()
arm.animation_data.action = None
for act in sorted(bpy.data.actions, key=lambda x: x.name):
    piste = arm.animation_data.nla_tracks.new()
    piste.name = act.name
    st = piste.strips.new(act.name, int(act.frame_range[0]), act)
    if hasattr(st, 'action_slot') and getattr(act, 'slots', None):
        st.action_slot = act.slots[0]
    piste.mute = False
print('actions', [x.name for x in bpy.data.actions])

ici = os.path.dirname(os.path.abspath(__file__))
os.makedirs(os.path.join(ici, 'hy3d', 'blend'), exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ici, 'hy3d', 'blend', 'perso-anime.blend'))
bpy.ops.object.select_all(action='DESELECT')
perso.select_set(True); arm.select_set(True)
bpy.ops.export_scene.gltf(filepath=SORTIE, export_format='GLB', use_selection=True,
                          export_animations=True, export_animation_mode='NLA_TRACKS', export_nla_strips_merged_animation_name='',
                          export_image_format='WEBP', export_image_quality=88,
                          export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6)
print('OK', SORTIE, os.path.getsize(SORTIE) // 1024, 'Ko')
