"""Allège un modèle généré (HY 3D) pour le temps réel.

blender -b -P allege.py -- <entree.glb> <sortie.glb> <triangles> <hauteur_m>

- simplifie le maillage (decimate collapse, UV gardées) ;
- recuit le relief du modèle d'origine dans une normal map 1024 ;
- base color réduite à 1024, matière mate (rugosité 0,85, pas de métal) ;
- pose les pieds au sol, centre, met à l'échelle voulue ;
- exporte en GLB Draco avec textures WebP.
"""
import bpy, sys, os

args = sys.argv[sys.argv.index('--') + 1:]
entree, sortie, cible, hauteur = args[0], args[1], int(args[2]), float(args[3])
mode = args[4] if len(args) > 4 else 'direct'  # direct : textures d'origine réduites (retenu) ; cuisson : recuites
# Leçon du 20/12 : sous ~50 000 triangles, la simplification casse les coutures de texture (taches).
TEX = 1024

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=entree)
haut = [o for o in bpy.context.scene.objects if o.type == 'MESH'][0]
for o in list(bpy.context.scene.objects):
    if o is not haut and o.type != 'MESH':
        bpy.data.objects.remove(o)
haut.parent = None
bpy.context.view_layer.objects.active = haut
haut.select_set(True)
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

# copie basse définition
bas = haut.copy()
bas.data = haut.data.copy()
bas.name = 'bas'
bpy.context.scene.collection.objects.link(bas)
nb = len(haut.data.polygons)
mod = bas.modifiers.new('dec', 'DECIMATE')
mod.decimate_type = 'COLLAPSE'
mod.ratio = min(1.0, cible / nb)
mod.use_collapse_triangulate = True
bpy.context.view_layer.objects.active = bas
bpy.ops.object.select_all(action='DESELECT')
bas.select_set(True)
bpy.ops.object.modifier_apply(modifier='dec')
bpy.ops.object.shade_smooth()
print('triangles', nb, '->', len(bas.data.polygons))

# matière d'origine : textures
mat_h = haut.data.materials[0]
couleur = None
for n in mat_h.node_tree.nodes:
    if n.type == 'TEX_IMAGE' and n.image and 'normal' not in n.image.name and 'metal' not in n.image.name:
        couleur = n.image

# nouvelle matière pour la copie
mat = bpy.data.materials.new('argile_perso')
mat.use_nodes = True
nt = mat.node_tree
bsdf = nt.nodes['Principled BSDF']
bsdf.inputs['Roughness'].default_value = 0.85
bsdf.inputs['Metallic'].default_value = 0.0
tc = nt.nodes.new('ShaderNodeTexImage')
coul = bpy.data.images.new('couleur', TEX, TEX, alpha=False)
tc.image = coul
nt.links.new(tc.outputs['Color'], bsdf.inputs['Base Color'])
imgn = bpy.data.images.new('relief', TEX, TEX, alpha=False, float_buffer=False)
imgn.colorspace_settings.name = 'Non-Color'
tn = nt.nodes.new('ShaderNodeTexImage')
tn.image = imgn
nm = nt.nodes.new('ShaderNodeNormalMap')
nt.links.new(tn.outputs['Color'], nm.inputs['Color'])
nt.links.new(nm.outputs['Normal'], bsdf.inputs['Normal'])
bas.data.materials.clear()
bas.data.materials.append(mat)

if mode == 'direct':
    # pas de cuisson : la décimation garde les UV, on réutilise les textures d'origine réduites
    for n in mat_h.node_tree.nodes:
        if n.type == 'TEX_IMAGE' and n.image:
            if 'normal' in n.image.name:
                src = n.image.copy(); src.scale(TEX, TEX); src.colorspace_settings.name = 'Non-Color'
                tn.image = src
            elif 'metal' not in n.image.name:
                src = n.image.copy(); src.scale(TEX, TEX)
                tc.image = src
    bpy.data.objects.remove(haut)
    haut = None

sc = bpy.context.scene
sc.render.engine = 'CYCLES'
try:
    prefs = bpy.context.preferences.addons['cycles'].preferences
    prefs.compute_device_type = 'METAL'
    prefs.get_devices()
    for d in prefs.devices:
        d.use = True
    sc.cycles.device = 'GPU'
except Exception as e:
    print('GPU indisponible', e)
sc.cycles.samples = 4
if mode == 'cuisson':
  # dépliage neuf du maillage simplifié (les anciennes UV ont été abîmées par la simplification)
  bpy.ops.object.select_all(action='DESELECT')
  bas.select_set(True)
  bpy.context.view_layer.objects.active = bas
  vieux = [u.name for u in bas.data.uv_layers]
  uv = bas.data.uv_layers.new(name='cuite')
  bas.data.uv_layers.active = uv
  uv.active_render = True
  bpy.ops.object.mode_set(mode='EDIT')
  bpy.ops.mesh.select_all(action='SELECT')
  bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=0.004, area_weight=0.0)
  bpy.ops.uv.pack_islands(margin=0.004)
  bpy.ops.object.mode_set(mode='OBJECT')
  for n in vieux:
      bas.data.uv_layers.remove(bas.data.uv_layers[n])
  nt.nodes.active = tn
  bpy.ops.object.select_all(action='DESELECT')
  haut.select_set(True)
  bas.select_set(True)
  bpy.context.view_layer.objects.active = bas
  taille = max(bas.dimensions)
  # la couleur d'origine, recuite avec une marge (sinon le fond noir de l'atlas déborde)
  for n in mat_h.node_tree.nodes:
      if n.type == 'NORMAL_MAP':
          for l in list(n.outputs[0].links):
              mat_h.node_tree.links.remove(l)
  reglages = dict(use_selected_to_active=True, cage_extrusion=taille * 0.02,
                  max_ray_distance=taille * 0.05, margin=8, margin_type='EXTEND')
  nt.nodes.active = tc
  bpy.ops.object.bake(type='DIFFUSE', pass_filter={'COLOR'}, **reglages)
  nt.nodes.active = tn
  bpy.ops.object.bake(type='NORMAL', **reglages)
  bpy.data.objects.remove(haut)

# pieds au sol, centré, à l'échelle
bpy.context.view_layer.objects.active = bas
bpy.ops.object.select_all(action='DESELECT')
bas.select_set(True)
zmin = min((bas.matrix_world @ v.co).z for v in bas.data.vertices)
xs = [(bas.matrix_world @ v.co).x for v in bas.data.vertices]
ys = [(bas.matrix_world @ v.co).y for v in bas.data.vertices]
bas.location.x -= (min(xs) + max(xs)) / 2
bas.location.y -= (min(ys) + max(ys)) / 2
bas.location.z -= zmin
bpy.ops.object.transform_apply(location=True, rotation=False, scale=False)
k = hauteur / bas.dimensions.z
bas.scale = (k, k, k)
bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)

os.makedirs(os.path.dirname(sortie), exist_ok=True)
ici = os.path.dirname(os.path.abspath(__file__))
os.makedirs(os.path.join(ici, 'hy3d', 'blend'), exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ici, 'hy3d', 'blend', os.path.basename(sortie).replace('.glb', '.blend')))
bpy.ops.export_scene.gltf(filepath=sortie, export_format='GLB', use_selection=True,
                          export_image_format='WEBP', export_image_quality=88,
                          export_draco_mesh_compression_enable=True,
                          export_draco_mesh_compression_level=6)
print('OK', sortie, os.path.getsize(sortie) // 1024, 'Ko')
