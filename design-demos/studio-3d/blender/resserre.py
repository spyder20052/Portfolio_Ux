"""Resserre un .glb sans toucher au Draco de Blender.
python3 -I blender/resserre.py entree.glb sortie.glb 60      (sorties de reduit.py)

AVIF par sharp (avif.mjs), pris dans le cache npx de gltf-transform 4.5.1. Le Draco de Blender est
gardé tel quel : réencodé par gltf-transform (reencode.mjs), il grossit de 10 à 16 % sur le personnage,
le zém, le palmier et le lampadaire, mais le flamboyant passe de 387 à 258 Ko : c'est le seul qui en sort.
Résultat du 20/12 : personnage 582 -> 450 Ko, sans aucune différence visible en gros plan.
- pistes d'animation constantes et égales à la pose de repos : retirées
- textures WebP -> AVIF (même résolution)
- accesseurs et vues inutiles purgés, binaire recompacté
"""
import json, struct, sys, subprocess, tempfile, os, math
E, S, Q = sys.argv[1], sys.argv[2], sys.argv[3]
ICI = os.path.dirname(os.path.abspath(__file__))
b = open(E, 'rb').read()
lj = struct.unpack('<I', b[12:16])[0]
j = json.loads(b[20:20 + lj])
o = 20 + lj
lb = struct.unpack('<I', b[o:o + 4])[0]
binaire = b[o + 8:o + 8 + lb]

def vue(i):
    v = j['bufferViews'][i]; d = v.get('byteOffset', 0)
    return binaire[d:d + v['byteLength']]

def lit(acc):
    a = j['accessors'][acc]
    n = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}[a['type']]
    assert a['componentType'] == 5126
    data = vue(a['bufferView'])[a.get('byteOffset', 0):]
    return [struct.unpack_from('<%df' % n, data, i * 4 * n) for i in range(a['count'])]

def proche(u, v, e=1e-4):
    return all(abs(x - y) < e for x, y in zip(u, v))

# 1. pistes au repos
retirees = 0
for an in j.get('animations', []):
    garde = []
    for ch in an['channels']:
        t = ch['target']; nd = j['nodes'][t['node']]; ch_ = t['path']
        repos = {'rotation': nd.get('rotation', [0, 0, 0, 1]), 'translation': nd.get('translation', [0, 0, 0]),
                 'scale': nd.get('scale', [1, 1, 1])}.get(ch_)
        if repos is not None:
            vals = lit(an['samplers'][ch['sampler']]['output'])
            if all(proche(v, repos) or (ch_ == 'rotation' and proche([-x for x in v], repos)) for v in vals):
                retirees += 1
                continue
        garde.append(ch)
    utiles = sorted({c['sampler'] for c in garde})
    nouveau = {s: i for i, s in enumerate(utiles)}
    an['samplers'] = [an['samplers'][s] for s in utiles]
    for c in garde: c['sampler'] = nouveau[c['sampler']]
    an['channels'] = garde

# 2. textures en AVIF
nouvelles = {}
for k, im in enumerate(j.get('images', [])):
    with tempfile.TemporaryDirectory() as d:
        src = os.path.join(d, 'a.webp'); dst = os.path.join(d, 'a.avif')
        open(src, 'wb').write(vue(im['bufferView']))
        subprocess.run(['node', os.path.join(ICI, 'avif.mjs'), src, dst, Q], check=True)
        nouvelles[k] = open(dst, 'rb').read()
    im['mimeType'] = 'image/avif'
for t in j.get('textures', []):
    ex = t.get('extensions', {})
    if 'EXT_texture_webp' in ex:
        ex['EXT_texture_avif'] = ex.pop('EXT_texture_webp')
for cle in ('extensionsUsed', 'extensionsRequired'):
    if cle in j:
        j[cle] = ['EXT_texture_avif' if x == 'EXT_texture_webp' else x for x in j[cle]]

# 3. purge et recompactage
acc_utiles = set()
for m in j['meshes']:
    for p in m['primitives']:
        acc_utiles |= set(p['attributes'].values())
        if 'indices' in p: acc_utiles.add(p['indices'])
for s in j.get('skins', []):
    if 'inverseBindMatrices' in s: acc_utiles.add(s['inverseBindMatrices'])
for an in j.get('animations', []):
    for s in an['samplers']: acc_utiles |= {s['input'], s['output']}
acc_liste = sorted(acc_utiles); acc_map = {a: i for i, a in enumerate(acc_liste)}
for m in j['meshes']:
    for p in m['primitives']:
        p['attributes'] = {k: acc_map[v] for k, v in p['attributes'].items()}
        if 'indices' in p: p['indices'] = acc_map[p['indices']]
for s in j.get('skins', []):
    if 'inverseBindMatrices' in s: s['inverseBindMatrices'] = acc_map[s['inverseBindMatrices']]
for an in j.get('animations', []):
    for s in an['samplers']: s['input'] = acc_map[s['input']]; s['output'] = acc_map[s['output']]
j['accessors'] = [j['accessors'][a] for a in acc_liste]

vues_utiles = {a['bufferView'] for a in j['accessors'] if 'bufferView' in a}
vues_utiles |= {im['bufferView'] for im in j.get('images', [])}
for m in j['meshes']:
    for p in m['primitives']:
        d = p.get('extensions', {}).get('KHR_draco_mesh_compression')
        if d: vues_utiles.add(d['bufferView'])
vliste = sorted(vues_utiles); vmap = {v: i for i, v in enumerate(vliste)}
img_de_vue = {im['bufferView']: k for k, im in enumerate(j.get('images', []))}
neuf = bytearray(); vues = []
for v in vliste:
    while len(neuf) % 4: neuf.append(0)
    donnees = nouvelles[img_de_vue[v]] if v in img_de_vue else vue(v)
    nv = {k: x for k, x in j['bufferViews'][v].items() if k not in ('byteOffset', 'byteLength')}
    nv['byteOffset'] = len(neuf); nv['byteLength'] = len(donnees); nv['buffer'] = 0
    vues.append(nv); neuf += donnees
for a in j['accessors']:
    if 'bufferView' in a: a['bufferView'] = vmap[a['bufferView']]
for im in j.get('images', []): im['bufferView'] = vmap[im['bufferView']]
for m in j['meshes']:
    for p in m['primitives']:
        d = p.get('extensions', {}).get('KHR_draco_mesh_compression')
        if d: d['bufferView'] = vmap[d['bufferView']]
j['bufferViews'] = vues
while len(neuf) % 4: neuf.append(0)
j['buffers'] = [{'byteLength': len(neuf)}]
js = json.dumps(j, separators=(',', ':')).encode()
while len(js) % 4: js += b' '
sortie = struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(neuf))
sortie += struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(neuf), 0x004E4942) + bytes(neuf)
open(S, 'wb').write(sortie)
print(os.path.basename(S), 'pistes retirées', retirees, len(b) // 1024, '->', len(sortie) // 1024, 'Ko', 'json', len(js) // 1024)
