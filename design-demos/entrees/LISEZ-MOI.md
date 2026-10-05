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
Koya recadre a sa page (la fenetre du navigateur et le bureau sont retires),
plus l'affiche `cover-*.webp` tiree d'une image de la video. Pour refaire :

```bash
ffmpeg -i design-demos/entrees/videos/koya.mp4 -vf "crop=1804:892:168:119,scale=1280:-2,fps=30" -an \
  -c:v libvpx-vp9 -b:v 0 -crf 34 -row-mt 1 -deadline good -cpu-used 2 -g 150 public/assets/projects/koya/presentation-1280.webm
ffmpeg -i design-demos/entrees/videos/koya.mp4 -vf "crop=1804:892:168:119,scale=1280:-2,fps=30" -an \
  -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -movflags +faststart -g 150 public/assets/projects/koya/presentation-1280.mp4
```
