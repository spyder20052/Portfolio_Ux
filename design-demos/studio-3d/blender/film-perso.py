"""Petit film de contrôle des animations du personnage (EEVEE).

blender -b hy3d/blend/perso-anime.blend -P film-perso.py -- <dossier_images>   (puis ffmpeg)
"""
import bpy, sys, math
from mathutils import Vector

SORTIE = sys.argv[sys.argv.index('--') + 1]
SUITE = [('Idle_Loop', 1), ('Walk_Loop', 3), ('Idle_Talking_Loop', 1), ('Jog_Fwd_Loop', 3), ('Interact', 1)]

sc = bpy.context.scene
arm = [o for o in sc.objects if o.type == 'ARMATURE'][0]
for t in arm.animation_data.nla_tracks:
    t.mute = True
piste = arm.animation_data.nla_tracks.new()
piste.name = 'film'
f = 1
for nom, fois in SUITE:
    act = bpy.data.actions[nom]
    st = piste.strips.new(nom, f, act)
    if getattr(act, 'slots', None):
        st.action_slot = act.slots[0]
    st.repeat = fois
    st.blend_in = st.blend_out = 0
    f = int(st.frame_end) + 1
sc.frame_start, sc.frame_end = 1, f - 1
sc.render.fps = 30

# lumière de fin d'après-midi, fond sable
monde = bpy.data.worlds.new('fond'); sc.world = monde
monde.use_nodes = True
monde.node_tree.nodes['Background'].inputs[0].default_value = (0.86, 0.80, 0.72, 1)
monde.node_tree.nodes['Background'].inputs[1].default_value = 0.9
soleil = bpy.data.objects.new('soleil', bpy.data.lights.new('soleil', 'SUN'))
soleil.data.energy = 3.2; soleil.data.color = (1.0, 0.85, 0.62); soleil.data.angle = 0.08
soleil.rotation_euler = (math.radians(50), 0, math.radians(-35))
sc.collection.objects.link(soleil)
sol = bpy.data.objects.new('sol', bpy.data.meshes.new('sol'))
import bmesh
bm = bmesh.new(); bmesh.ops.create_circle(bm, cap_ends=True, radius=2.2, segments=64); bm.to_mesh(sol.data)
m = bpy.data.materials.new('sable'); m.use_nodes = True
m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.78, 0.62, 0.45, 1)
m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 1
sol.data.materials.append(m)
sc.collection.objects.link(sol)

cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
cam.data.lens = 60
sc.collection.objects.link(cam); sc.camera = cam
cible = Vector((0, 0, 0.85))
cam.location = Vector((2.6, -4.6, 1.7))
cam.rotation_euler = (cible - cam.location).to_track_quat('-Z', 'Y').to_euler()

moteurs = [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items]
sc.render.engine = 'BLENDER_EEVEE_NEXT' if 'BLENDER_EEVEE_NEXT' in moteurs else 'BLENDER_EEVEE'
sc.render.resolution_x, sc.render.resolution_y = 720, 900
sc.render.film_transparent = False
sc.view_settings.view_transform = 'AgX'
sc.view_settings.look = 'AgX - Medium High Contrast' if 'AgX - Medium High Contrast' in [i.identifier for i in sc.view_settings.bl_rna.properties['look'].enum_items] else 'None'
sc.render.image_settings.file_format = 'JPEG'
sc.render.image_settings.quality = 92
sc.render.filepath = SORTIE.rstrip('/') + '/f_'
bpy.ops.render.render(animation=True)
print('OK', SORTIE, sc.frame_end, 'images')
