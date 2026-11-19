"""Blender --factory-startup -b -P blender/coupe.py -- /tmp/atelier"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from maquette import *

chene = mat("Parquet miel", "c18e65")
papier = mat("Papier coton", "fff3d6")
encre = mat("Encre", "283039")
rouge = mat("Velours", "a44232")
nuit = mat("Salle obscure", "482e32")
laiton = mat("Laiton", "cc9251", 0.45)
lumiere = mat("Ampoules", "ffd69a", emission=2)
bleu = mat("Bleu sérigraphie", "355886")
mousse = mat("Lin vert", "829273")
zones = [section(n) for n in ("Imprimerie", "Identités", "Interfaces", "Projection", "Terrasse")]


def tige(m, a, b, r, fin=None, n=12):
    axe = Vector(b) - Vector(a)
    rotation = axe.to_track_quat('Z', 'Y')
    def cercle(centre, rayon):
        return [Vector(centre) + rotation @ Vector((rayon*cos(i*2*pi/n), rayon*sin(i*2*pi/n), 0)) for i in range(n)]
    extrusion(zone, m, cercle(a, r), cercle(b, fin or r), min(r * 0.15, 0.012))


def meuble(m, x, y, z, l, p, h, rayon=0.02):
    bloc(zone, m, x, y, base + z, l, p, h, rayon)


def pied(m, x, y, z, h, r, fin=None):
    tige(m, (x,y,base+z), (x,y,base+z+h), r, fin)


def tirage(nom, x, y, z, l, h, cadre=metal):
    meuble(cadre, x, y, z-0.055, l+0.11, 0.085, h+0.11)
    objet = mesh(zone, nom, papier, [(x+u, y-0.055, base+z+v) for u,v in
                 [(-l/2,0),(l/2,0),(l/2,h),(-l/2,h)]], [(0,1,2,3)])
    uv = objet.data.uv_layers.new()
    for i, point in enumerate([(0,0),(1,0),(1,1),(0,1)]):
        uv.data[i].uv = point


def casier(x,y,largeur,n):
    meuble(bois_sombre,x,y,0,largeur,0.66,n*0.16+0.12)
    for i in range(n):
        z = 0.07+i*0.16
        meuble(chene,x,y-0.34,z,largeur-0.07,0.08,0.146)
        meuble(laiton,x,y-0.41,z+0.06,0.24,0.075,0.036)
    meuble(bois,x,y,n*0.16+0.1,largeur+0.06,0.73,0.075)


def plante(x,y,z,taille):
    pied(brique,x,y,z,0.37*taille,0.16*taille,0.235*taille)
    pied(terre,x,y,z+0.36*taille,0.02,0.214*taille)
    for i in range(13):
        a = i * 2.4
        longueur = taille * (0.49+0.2*hasard.random())
        points = []
        for j in range(6):
            t = j/5
            r = longueur*t*(0.32+i/14)
            h = taille*0.36+longueur*(1.8*t-(0.6+i/13)*t*t)
            for k in [-1,0,1]:
                v = longueur*k*0.16*(0.05+sin(pi*t))
                points.append((x+r*cos(a)-v*sin(a), y+r*sin(a)+v*cos(a), base+z+h-abs(v)*0.45))
        faces = [(j,j+3,j+4,j+1) for j in range(15) if j%3 != 2]
        polygone(zone,[olive,feuille,ombre_verte][i%3],points,faces,0)


def suspension(x,y):
    pied(metal,x,y,2.42,0.61,0.014)
    pied(bois_sombre,x,y,2.26,0.22,0.26,0.07)
    pied(lumiere,x,y,2.245,0.023,0.235)


def assise(x,y):
    pied(bois,x,y,0.57,0.11,0.33)
    for i in range(4):
        a = pi/4+i*pi/2
        tige(bois_sombre,(x+0.31*cos(a),y+0.31*sin(a),base),(x+0.21*cos(a),y+0.21*sin(a),base+0.58),0.038)


for niveau, zone in enumerate(zones):
    base = niveau*3.26
    # Trémie ouverte sur la volée du dessous, palier et rive extérieure.
    if niveau:
        meuble(craie,0.65,0,-0.24,5.35,4.38,0.24,0.045)
        meuble(craie,-2.67,-1.59,-0.24,1.30,1.20,0.24)
        meuble(craie,-2.67,1.91,-0.24,1.30,0.56,0.24)
        meuble(craie,-3.20,0.32,-0.24,0.25,2.62,0.24)
    else:
        meuble(craie,0,0,-0.24,6.65,4.38,0.24,0.065)
    for j in range(14):
        teinte = (bois if j%3 else bois_sombre) if niveau==3 else (chene if j%3 else interieur)
        court = niveau and 4 <= j <= 11
        meuble(teinte,0.63 if court else 0,-2.01+j*0.31,-0.018,5.2 if court else 6.49,0.307,0.038,0.007)
    if niveau == 4:
        break
    mur = nuit if niveau==3 else creme
    meuble(mur,0,2.04,0,6.52,0.20,3.04)
    meuble(mur,-3.18,0,0,0.20,4.16,3.04)
    meuble(bois_sombre,0,1.91,0,6.35,0.08,0.13)
    meuble(bois_sombre,-3.04,0,0,0.08,4,0.13)
    # Volée latérale et garde-corps en acier, avec claustra en terre cuite.
    for i in range(13):
        meuble(bois,-2.51,-1.86+i*0.286,i*0.25,1.02,0.31,0.11)
        if i%3 == 0:
            pied(metal,-2.02,-1.86+i*0.286,i*0.25,0.79,0.023)
    tige(metal,(-2.02,-1.86,base+0.79),(-2.02,1.57,base+3.79),0.035)
    claustra(zone,-3.11,-2.09,base+0.07,3,9)
    meuble(craie,-2.02,-1.99,0,0.18,0.28,3.04)
    if niveau != 3:
        suspension(-1.47,-0.95)
        suspension(2.72,-0.95)
        plante(2.63,-1.43,0.02,0.86)

zone = zones[0]
base = 0
for i,nom in enumerate(['movie-night','competition','ma-campagne','hack-snack']):
    tirage(nom,-1.22+i*1.12,1.83,1.21,[0.82,0.82,0.65,0.82][i],1.16 if i!=3 else 0.82,bois_sombre)
casier(1.74,1.35,2.04,5)
for i,m in enumerate([rouge,bleu,laiton,olive]):
    pied(m,1.14+i*0.34,1.31,0.975,0.23,0.115)
    pied(craie,1.14+i*0.34,1.31,1.20,0.04,0.125)
# Presse de sérigraphie, châssis relevé et racle.
for x in [-1.06,1.13]:
    for y in [-1.29,0.02]:
        pied(metal,x,y,0,0.96,0.059)
meuble(bois,0.03,-0.64,0.22,2.3,1.42,0.08)
meuble(chene,0.03,-0.64,0.93,2.5,1.58,0.12)
for i in range(5):
    meuble(papier,-0.24,-0.62,0.31+i*0.043,1.36,0.91,0.042,0.006)
meuble(papier,0,-0.65,1.06,1.79,1.08,0.015)
for x in [-0.96,0.96]:
    tige(bois_sombre,(x,-1.22,1.44),(x,-0.08,1.12),0.061)
    meuble(metal,x,-0.07,1.05,0.2,0.18,0.15)
for y,h in [(-1.22,1.44),(-0.08,1.12)]:
    meuble(bois,0,y,h-0.04,2,0.1,0.09)
meuble(bleu,0,-0.67,1.08,0.92,0.15,0.08)
meuble(bois,0,-0.67,1.15,0.92,0.08,0.08)
for i in range(6):
    pied([papier,chene,bleu][i%3],-1.46+i%3*0.19,1.25+i//3*0.21,0,1.13+hasard.random()*0.49,0.086)

zone = zones[1]
base = 3.26
meuble(bois_sombre,0.18,1.86,0.84,3.71,0.12,1.89)
for i,nom in enumerate(['snaki','zitawi','arbitrachain','ilot-foncier']):
    tirage(nom,-1.12+i*0.86,1.72,1.44,0.73,1.03 if i==1 else 0.73,craie)
    pied(laiton,-1.12+i*0.86,1.67,2.51,0.06,0.025)
for i,m in enumerate([brique,bleu,sauge,rouge,papier,laiton]):
    meuble(m,-1.19+i*0.41,1.71,1.04,0.36,0.06,0.19)
casier(2.52,1.29,1.05,6)
plante(2.51,1.29,1.14,0.66)
for x in [-1.16,0.88]:
    for y in [-1.19,0.35]:
        tige(bois,(x,y,base),(x,-0.42,base+1.10),0.075)
    meuble(bois_sombre,x,-0.42,0.31,0.09,1.17,0.10)
meuble(bois,-0.13,-0.42,1.02,2.62,1.53,0.13)
meuble(papier,-0.19,-0.46,1.16,1.51,1.07,0.02)
for i,m in enumerate([bleu,brique,sauge]):
    meuble(m,-0.62+0.42*i,-0.47,1.19,0.31,0.36,0.018)
pied(terre,0.87,0,1.15,0.31,0.12)
for i in range(6):
    tige([rouge,laiton,bleu][i%3],(0.87,0,base+1.24),(0.72+i*0.06,0.04,base+1.73+hasard.random()*0.12),0.016)
assise(0.45,-1.61)
for a,b in [((-1.29,0,1.15),(-1.56,0,1.78)),((-1.56,0,1.78),(-0.95,0,2.09))]:
    tige(metal,Vector(a)+Vector((0,0,base)),Vector(b)+Vector((0,0,base)),0.033)
pied(bleu,-0.95,0,1.87,0.23,0.22,0.07)

zone = zones[2]
base = 6.52
for i in range(29):
    meuble(bois if i%4 else bois_sombre,-1.70+i*0.167,1.89,0.14,0.13,0.08,2.87)
for x in [-1.38,2.42]:
    casier(x,0.83,0.68,5)
meuble(bois_sombre,0.51,0.82,0.97,4.76,1.47,0.15)
for i,nom in enumerate(['curious','koya','vintage']):
    x = -1.01+i*1.50
    pied(metal,x,1.04,1.12,0.59,0.042)
    meuble(metal,x,1.04,1.12,0.57,0.31,0.045)
    tirage(nom,x,1.00,1.46,1.32,0.72,encre)
meuble(encre,0.5,0.38,1.13,1.17,0.35,0.041)
for i in range(12):
    for j in range(4):
        meuble(craie,0.002+i*0.091,0.27+j*0.077,1.17,0.078,0.061,0.021,0.007)
meuble(bleu,1.56,0.39,1.13,0.6,0.41,0.014)
meuble(craie,1.56,0.39,1.15,0.14,0.22,0.078,0.06)
pied(metal,0.29,-0.71,0.13,0.49,0.07)
for i in range(5):
    a = i*pi*0.4
    x,y=0.29+0.45*cos(a),-0.71+0.45*sin(a)
    tige(metal,(0.29,-0.71,base+0.19),(x,y,base+0.12),0.04)
    pied(encre,x,y,0.02,0.105,0.067)
meuble(mousse,0.29,-0.71,0.53,0.86,0.82,0.19,0.1)
meuble(mousse,0.29,-1.05,0.64,0.86,0.23,0.81,0.11)

zone = zones[3]
base = 9.78
tirage('film-vintage',0.58,1.77,0.60,3.72,2.09,encre)
for i in range(8):
    meuble(rouge,-1.81+(i%4)*0.14+(i//4)*4.38,1.61,0.02,0.185,0.26+0.11*(i%2),2.99,0.087)
for j in range(2):
    h = (1-j)*0.25
    y = -1.43+j*1.34
    meuble(nuit,0.56,y,0,4.88,1.3,h+0.09)
    for i in range(4):
        x = -1.1+i*1.1
        meuble(nuit,x,y,h+0.09,0.73,0.62,0.31)
        meuble(rouge,x,y,h+0.32,0.92,0.81,0.21,0.10)
        meuble(rouge,x,y-0.37,h+0.40,0.92,0.26,0.82,0.13)
        for u in [-0.46,0.46]:
            meuble(bois_sombre,x+u,y,h+0.27,0.115,0.81,0.41,0.05)
meuble(encre,2.48,-1.23,2.57,0.76,0.49,0.26,0.06)
pied(metal,2.48,-1.23,2.82,0.23,0.065)
tige(lumiere,(2.48,-1,base+2.7),(2.48,-0.9,base+2.7),0.084)

zone = zones[4]
base = 13.04
pergola(zone,-0.98,0.12,base)
for x in [-3.12,3.12]:
    meuble(creme,x,0,0,0.19,4.12,0.61)
    for y in [-1.58,0.04,1.55]:
        plante(x*0.83,y,0.02,1.14)
lamelles(zone,0,1.89,base,6.18,0.95)
meuble(bois,0,1.91,0.94,6.26,0.17,0.09)
for x in [-1.55,-0.51]:
    meuble(bois,x,0.89,0.14,1.01,1.1,0.21)
    meuble(papier,x,0.86,0.34,1,1,0.23,0.1)
    meuble(mousse,x,1.29,0.53,1,0.25,0.53,0.11)
pied(bois_sombre,-0.77,-0.66,0,0.43,0.11)
pied(chene,-0.77,-0.66,0.43,0.1,0.64)
plante(-0.77,-0.66,0.53,0.39)
for i in range(15):
    x = -2.47+i*0.31
    z = 1.56-0.43*sin(pi*i/14)
    if i:
        tige(metal,precedent,(x,0.12,base+z),0.012)
    precedent=(x,0.12,base+z)
    pied(lumiere,x,0.12,z-0.14,0.12,0.058,0.035)
pied(bois_sombre,x,0.12,0,1.57,0.045)

for (zone,m,biseau),(positions,faces) in lots.items():
    o = mesh(zone,m.name,m,positions,faces)
    if biseau:
        bevel = o.modifiers.new("Arêtes douces","BEVEL")
        bevel.width = biseau
        bevel.segments = 3 if biseau>0.045 else 1
        bevel.harden_normals = True
        o.modifiers.new("Normales","WEIGHTED_NORMAL")
for zone in zones:
    parent = bpy.data.objects.new(zone,None)
    collections[zone].objects.link(parent)
    for o in collections[zone].objects:
        if o != parent:
            o.parent = parent
for ecran in bpy.data.screens:
    for area in ecran.areas:
        if area.type == 'VIEW_3D':
            vue = area.spaces.active
            vue.shading.color_type='MATERIAL'
            vue.region_3d.view_location=(0,0,7)
            vue.region_3d.view_distance=24
            vue.region_3d.view_rotation=Vector((10,-22,8)).to_track_quat('Z','Y')
bpy.ops.wm.save_as_mainfile(filepath=str(sortie/'coupe.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(sortie/'coupe.glb'),export_apply=True,export_draco_mesh_compression_enable=True,
                          export_draco_position_quantization=13,export_draco_normal_quantization=9)
