"""Exporte une version légère du personnage animé, pour une scène donnée.

blender -b hy3d/blend/perso-anime.blend -P export-perso.py -- <sortie.glb> <Anim1,Anim2,...>

- ne garde que les animations nommées ;
- retire les pistes des doigts (invisibles à la distance de jeu) ;
- laisse l'exporteur simplifier les courbes (optimize_animation_size).
"""
import bpy, sys, re

args = sys.argv[sys.argv.index('--') + 1:]
SORTIE, GARDE = args[0], args[1].split(',')
DOIGT = re.compile(r'(thumb|index|middle|ring|pinky)_0')

arm = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]
for t in list(arm.animation_data.nla_tracks):
    if t.name not in GARDE:
        arm.animation_data.nla_tracks.remove(t)
for act in list(bpy.data.actions):
    if act.name not in GARDE:
        bpy.data.actions.remove(act)
        continue
    courbes = []
    if getattr(act, 'layers', None):
        for lay in act.layers:
            for st in lay.strips:
                for cb in st.channelbags:
                    courbes.append(cb.fcurves)
    elif hasattr(act, 'fcurves'):
        courbes.append(act.fcurves)
    for fcs in courbes:
        for fc in [f for f in fcs if DOIGT.search(f.data_path)]:
            fcs.remove(fc)

bpy.ops.object.select_all(action='DESELECT')
for o in bpy.data.objects:
    if o.type in ('ARMATURE', 'MESH'):
        o.select_set(True)
bpy.ops.export_scene.gltf(filepath=SORTIE, export_format='GLB', use_selection=True,
                          export_animations=True, export_animation_mode='NLA_TRACKS', export_nla_strips_merged_animation_name='',
                          export_optimize_animation_size=True, export_force_sampling=True, export_frame_step=2,
                          export_image_format='WEBP', export_image_quality=88,
                          export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6)
import os
print('OK', SORTIE, os.path.getsize(SORTIE) // 1024, 'Ko', GARDE)
