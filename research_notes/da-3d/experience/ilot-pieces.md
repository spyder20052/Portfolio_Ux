# Îlot · les pièces à générer (tranche verticale)

Générateur retenu le 20/12/2026 : **HY 3D Global** (Tencent), sur https://hy3d.tencent.ai, avec le quota gratuit
quotidien. Méthode : une image propre par objet → génération de la forme → retopologie (maillage léger) →
texture → export GLB. Ensuite, dans Blender, je ramène chaque objet à notre palette d'argile, je règle
l'échelle et je pose les squelettes.

Conditions lues le 20/12 (version du 6/2/2026) :
- 6.3 : les droits sur les modèles générés sont cédés à l'utilisateur ;
- 6.6 : si l'on publie ces modèles, indiquer qu'ils sont générés par IA ;
- 6.7 : des marques d'IA, visibles ou non, peuvent être ajoutées.

Référence de style pour tout : `research_notes/da-3d/studio/genere/quartier-v3-valide.jpg` (validé).

## Ordre de génération (priorité)

| # | Pièce | Image d'entrée | Ce qui bouge dans l'îlot |
|---|---|---|---|
| 1 | Ton personnage | `studio/genere/perso-pose-neutre-v1.jpg` (prête) | marche, attend, salue (animations Quaternius reportées) |
| 2 | Le zém jaune | planche 1, case 1 | passe dans la rue, phare, léger roulis, klaxon discret |
| 3 | Le palmier | planche 1, case 2 | palmes au vent |
| 4 | Le flamboyant | planche 1, case 3 | feuillage au vent, quelques fleurs qui tombent |
| 5 | Le lampadaire solaire | planche 1, case 4 | s'allume au crépuscule |
| 6 | La poule et ses poussins | planche 2, case 1 | picorent, fuient quand on approche |
| 7 | Le kiosque à bâche bleue | planche 2, case 2 | la bâche bat au vent |
| 8 | Le banc | planche 2, case 3 | on peut s'y asseoir |
| 9 | La jardinière | planche 2, case 4 | feuilles au vent |

Les lettres SPYNEL restent en Mourier, extrudées dans Blender : c'est de la typographie, pas un décor.

## Planche 1 · consigne d'image (à coller avec `quartier-v3-valide.jpg` en pièce jointe)

> Using the attached image as the exact style reference (soft clay miniature diorama, matte handmade
> materials, warm neutral light, contemporary chic Cotonou), create a 2×2 grid of four separate objects on a
> plain light grey background, each one centred in its own cell, fully visible, seen in a three-quarter view
> from slightly above, with generous empty space around it and no shadows touching other cells:
> 1. the yellow motorbike-taxi (zémidjan, small 125cc commuter motorbike, not a chopper), on its stand;
> 2. a coconut palm tree with a slightly curved trunk;
> 3. a flamboyant tree (royal poinciana) in full red bloom, wide umbrella canopy;
> 4. a slim modern solar street lamp with its small panel on top.
> No text, no people, no ground plates, square image.

## Planche 2 · même méthode

> Same attached style reference, same rules (2×2 grid, plain light grey background, one object per cell,
> three-quarter view from slightly above, fully visible, no text):
> 1. a brown hen with three yellow chicks next to her;
> 2. a small street kiosk with a blue tarp awning and a wooden stool;
> 3. a simple contemporary bench in concrete and wood;
> 4. a rectangular concrete planter with tropical leafy plants.

Je découpe ensuite chaque case (512 px) pour HY 3D.
