# Le nom Spynel en Mourier, écrit comme le logo, en volume : une lettre par nœud, origine au pied (pour basculer),
# biseau arrondi qui accroche la lumière. Usage : blender -b -P lettres.py -- ../public/monde/lettres.glb
import bpy, sys, os, math
ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = sys.argv[sys.argv.index('--') + 1]
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
police = bpy.data.fonts.load(ICI + '/mourier.otf')
HAUT = 1.05          # hauteur des capitales, en mètres (Spynel mesure ≈ 1,1 m à l'écran)
x = 0.0
lettres = []
for i, c in enumerate('Spynel'):   # comme le logo : S capital, puis minuscules
    cu = bpy.data.curves.new(f'l{i}', 'FONT'); cu.body = c; cu.font = police
    cu.size = 1.0; cu.extrude = 0.07; cu.bevel_depth = 0.018; cu.bevel_resolution = 3
    cu.align_x = 'LEFT'; cu.fill_mode = 'BOTH'
    o = bpy.data.objects.new(f'lettre_{i}_{c}', cu); scene.collection.objects.link(o)
    bpy.context.view_layer.update()
    lettres.append(o)
# mise à l'échelle commune d'après la hauteur de la plus haute lettre
h = max(o.dimensions.y for o in lettres)
k = HAUT / h
for o in lettres:
    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    o.scale = (k, k, k)
    o.rotation_euler = (math.pi / 2, 0, 0)       # debout, face à -y… puis tourné face à +z dans glTF
    bpy.ops.object.convert(target='MESH')
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(40))
    bpy.ops.object.origin_set(type='ORIGIN_GEOMETRY', center='BOUNDS')
    o.location = (x + o.dimensions.x / 2, 0, o.dimensions.z / 2)
    bpy.context.view_layer.update()
    # origine au pied, au centre
    me = o.data
    for v in me.vertices:
        v.co.z += o.dimensions.z / 2
    o.location.z = 0
    x += o.dimensions.x + 0.1
# centrer le mot
for o in lettres:
    o.location.x -= (x - 0.1) / 2
for o in lettres:
    print('LETTRE', o.name, [round(d, 3) for d in o.dimensions], round(o.location.x, 3), len(o.data.polygons))
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=SORTIE, export_format='GLB', use_selection=True,
    export_apply=True, export_materials='NONE', export_normals=True, export_texcoords=False,
    export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=10,
    export_draco_position_quantization=12, export_draco_normal_quantization=9)
print('OK', SORTIE, os.path.getsize(SORTIE) // 1024, 'Ko')
