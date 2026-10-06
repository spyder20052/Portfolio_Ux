# Entrées du décor du hero

Dépose ici, puis lance `python3 design-demos/decoupe-fenetre.py` :

| Fichier | Rôle | Obligatoire |
|---|---|---|
| `decor-16x9.png` | le rendu pour ordinateur, vitre en vert `#00B140` | oui |
| `decor-4x5.png` | le même plan pour téléphone | non |
| `decor-nuit-16x9.png`, `decor-nuit-4x5.png` | la version nuit | non — sans elle, le décor se retire en mode sombre |
| `vue.gif` (ou `.mp4`, `.mov`, `.webm`) | ce qu'on voit par la fenêtre | non |

La découpe rend la vitre transparente, convertit la vue en vidéo légère,
et écrit la fiche directement dans `index.html`. Pour tout retirer :
`python3 design-demos/decoupe-fenetre.py --retire`.

Les fichiers déposés ici ne sont pas versionnés : ce sont des sources
lourdes. Seuls les fichiers produits dans `public/assets/hero/` le sont.

## Les presentations filmees des sites (`videos/`)

Les captures d'ecran brutes de Curious. (`curious.mov`, 124 Mo) et de Koya
(`koya.mp4`, 61 Mo) vivent ici, hors de `public/`, pour ne jamais partir
dans un build. Ce qui est publie est dans `public/assets/projects/<site>/` :
`presentation-1280` et `presentation-720`, en `.webm` (VP9) et `.mp4`
(H.264), 30 images par seconde, sans son (la piste de Koya etait muette),
chacune recadree a la page seule (Koya : la fenetre du navigateur et le
bureau sont retires — la fenetre est mesuree au pixel sur plusieurs
instants, car l'ecran est zoome entre 6 et 9 s ; Curious : le fin cadre
sombre de la capture), et
**coupee pour partir sur son hero pose** (Curious a 5,2 s, Koya a 2,8 s) :
l'affiche `cover-*.webp` est exactement la premiere image de la video, pour
que le fondu de l'une a l'autre ne se voie pas dans la carte. Pour refaire :

```bash
# Koya (Curious : -ss 5.2 et crop=1922:1052:7:9 sur curious.mov)
ffmpeg -ss 2.8 -i design-demos/entrees/videos/koya.mp4 -vf "crop=1742:850:168:114,scale=1280:-2,fps=30" -an \
  -c:v libvpx-vp9 -b:v 0 -crf 34 -row-mt 1 -deadline good -cpu-used 2 -g 150 public/assets/projects/koya/presentation-1280.webm
ffmpeg -ss 2.8 -i design-demos/entrees/videos/koya.mp4 -vf "crop=1742:850:168:114,scale=1280:-2,fps=30" -an \
  -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -movflags +faststart -g 150 public/assets/projects/koya/presentation-1280.mp4
ffmpeg -ss 2.8 -i design-demos/entrees/videos/koya.mp4 -frames:v 1 -vf "crop=1742:850:168:114" affiche.png   # puis cover-small/medium/large
python3 design-demos/palette-cartes.py && python3 design-demos/mur-cartes.py
```

## Le film de Mr Crispy (06/10/2026)

Monte en code par Spynel (`design-demos/films/crispy/`, 30 s, 16:9 seulement,
muet), livre dans `design-demos/films/crispy/out/livraison/crispy_v01_16x9_30fps.mp4`
(non versionne). Sur la carte « Crispy » et dans sa fiche, il est **coupe de
2,1 s a 28,8 s** (26,7 s) : le logo est peint au debut et a la fin a la meme
place, la boucle tient sans le mur nu du depart (qui aurait fait une affiche
vide). L'affiche `film-*.webp` est sa premiere image.

```bash
F=design-demos/films/crispy/out/livraison/crispy_v01_16x9_30fps.mp4
for w in 1280 720; do
  ffmpeg -ss 2.1 -t 26.7 -i $F -vf "scale=$w:-2,fps=30" -an -c:v libvpx-vp9 -b:v 0 -crf 34 -row-mt 1 -deadline good -cpu-used 2 -g 150 public/assets/projects/crispy/presentation-$w.webm
  ffmpeg -ss 2.1 -t 26.7 -i $F -vf "scale=$w:-2,fps=30" -an -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -profile:v high -level 4.1 -movflags +faststart -g 150 public/assets/projects/crispy/presentation-$w.mp4
done
ffmpeg -ss 2.1 -i $F -frames:v 1 affiche.png   # puis film-small/medium/large, et design-demos/mur-cartes.py
```

