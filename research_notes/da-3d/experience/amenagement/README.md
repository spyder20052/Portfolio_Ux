# Îlot · plan d'aménagement « Le coin de Spynel » (20 décembre 2026)

Demande de Spynel : « on doit aller beaucoup plus loin dans la personnalisation et la conception
d'espace 3D aménagé ». Référence : `research_notes/da-3d/studio/genere/reference-maison-coupe-rue.jpg`.

**Idée.** L'îlot n'est plus un bout de nature : c'est la rue devant sa maison-atelier. On lit qui il est
avant d'entrer :
- ses affiches en vitrine (chaque affiche touchée ouvre un projet) ;
- son zém dans sa baie ;
- son nom planté dans un massif ;
- le kiosque du coin.

Le portail de la maison est la porte vers la maison en coupe, c'est-à-dire la suite de l'interface.

Plan : `plan-ilot.jpg` (source `plan-ilot.html`). Les coordonnées sont celles de `PLAN` et de `TOUR` dans
`design-demos/studio-3d/src/ilot.js`.

## Règles du plan

- La venelle reste libre : tout ce qui est solide se tient derrière les bordures.
- Le personnage contourne les obstacles (`OBSTACLES` dans `ilot.js`).
- Au fond, trois maisons : la maison-atelier au centre, deux voisines. Au milieu : massifs, zém, lampe. Devant : place, nom, banc, kiosque.
- Chaque pièce doit pouvoir être touchée et réagir : rien de décoratif mort.
- HY 3D donne 4 générations gratuites par jour. Les modèles publiés porteront la mention « généré par IA ».

## Images d'entrée

Planche 2, déjà prête (`studio/genere/objets-ilot/`) : 06 poule, 07 kiosque, 08 banc, 09 jardinière.

Il manque la **planche 3**. Elle est à générer par Spynel avec son outil d'images habituel, en joignant `reference-maison-coupe-rue.jpg` :

> Using the attached image as the exact style reference (soft clay miniature diorama, matte handmade
> materials, warm neutral light, contemporary chic Cotonou), create a 2×2 grid of four separate objects on a
> plain light grey background, each one centred in its own cell, fully visible, seen in a three-quarter view
> from slightly above, with generous empty space around it, no text, no people, no ground plates:
> 1. the two-storey cream house-studio seen from the street, closed (not cut away): terracotta claustra
>    brick panel, tall wooden slatted shutters, a large ground-floor shop window with colourful posters
>    behind the glass, a small rooftop pergola;
> 2. a low cream rendered wall, about 6 m long, with a sliding gate in vertical wooden slats and trimmed
>    hedges on top of the wall;
> 3. a sage-green modern cubic two-storey house with a balcony and wooden shutters;
> 4. a cream cubic two-storey house with three small solar panels on the flat roof.
> Square image.

## Ordre de génération

| Jour | Pièces |
|---|---|
| 1 | maison-atelier (planche 3·1), kiosque (07), banc (08), jardinière (09) |
| 2 | muret + portail (3·2), voisine sauge (3·3), voisine crème (3·4), poule (06) |

Ce qui se fait sans générateur, peint dans le sol :
- le seuil pavé jusqu'au portail ;
- la baie du zém ;
- l'éclairage du soir.
