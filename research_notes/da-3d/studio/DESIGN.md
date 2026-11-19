# Portfolio 3D · Le studio en coupe · DESIGN.md

Direction artistique figée le 19 décembre 2026, d'après les images validées par Spynel.
Référence visuelle : `genere/quartier-v3-valide.jpg` (le quartier et la maison) et `genere/perso-feuille-v1.webp`
(le personnage). Ce fichier prime sur `index.html` (le dossier de conception), qui date d'avant ces choix.

## 1. L'idée

La maison-atelier de Spynel, ouverte en coupe comme une maquette, au milieu d'une petite rue contemporaine de
Cotonou. On la parcourt au simple défilement, de la rue jusqu'au toit ; chaque étage est un métier et une
expérience. Le visiteur garde un point de vue libre. Son personnage en feutre vit dedans.

Ce que le site n'est pas : un jeu à piloter (la conduite a été refusée), un décor folklorique ou précaire
(tôle, citerne, fils électriques, caniveau, chaise en plastique sont bannis), un rendu plastique saturé
« IA douillet ».

## 2. Matière et rendu

- Tout le monde est une **maquette en pâte à modeler mate** : volumes arrondis, arêtes biseautées, grain léger,
  occlusion ambiante douce, ombres de contact très douces. Jamais de brillance vernie.
- Le personnage est en **feutre et papier épais mats** : la même famille tactile que la maquette.
- Lumière de studio douce, venue du haut à gauche ; lampes chaudes dans les pièces.
- Le quartier est posé sur un **socle** arrondi en argile sable, sur un fond uni : c'est un objet, pas un monde
  sans bord.

## 3. Palette (mesurée sur l'image validée)

| Rôle | Teinte |
|---|---|
| Fond | `#EFECE3` |
| Socle | `#DCCCB3` |
| Enduit blanc chaud | `#E2D5C4` |
| Pavés, trottoir | `#D1C8BF` |
| Brique ajourée | `#90563A` |
| Teck, lames de bois | `#996C4B` |
| Chêne des sols et meubles | `#BF8F5D` |
| Olive (un voisin, accents végétaux) | `#A19A6F` |
| Velours terracotta | `#7D3324` |
| Accent unique cobalt (peu, sur de petits objets) | `#496185` |

Règle : une seule couleur saturée par scène, le cobalt, en accent. Tout le reste est chaud et retenu.

## 4. Architecture

- **La maison de Spynel** est la plus soignée de la rue : maison-atelier d'architecte, enduit blanc chaud, dalles
  fines, écran vertical en brique ajourée (le claustra réinventé), lames de teck autour du toit, menuiseries noires
  fines, jardinières à chaque dalle, escalier fin à rambarde noire, ascenseur vitré. Murs avant et droit retirés.
- **Les voisins** sont contemporains, fermés, plus bas et plus simples : toits plats, enduits blanc, sable, olive,
  lames de bois, balcons plantés, panneaux solaires.
- **La rue** : pavés autobloquants propres, trottoir, haies basses, palmiers royaux, un flamboyant en fleurs,
  lampadaires fins, un zém jaune et noir garé, un kiosque à café soigné.
- Le contexte local passe **par le haut** : la brique, le claustra réinventé, le flamboyant, le zém. Jamais par la
  précarité.

## 5. Les étages

| Niveau | Lieu | Projets | Objet principal |
|---|---|---|---|
| Rue | L'arrivée | — | la façade, le zém |
| RDC | L'imprimerie | affiches et campagnes | table de sérigraphie |
| 1er | L'atelier des marques | identités | table à dessin en chêne, radio |
| 2e | La salle des écrans | sites et interfaces | bureau en noyer, trois écrans |
| 3e | La salle privée | films | quatre fauteuils en velours, projecteur |
| Toit | La terrasse | à propos, contact | pergola, guirlande, transat |
| Cave | Le labo, caché | expériences | à définir |

Chaque étage est modélisé à part, avec une vingtaine de micro-détails qui racontent la vie de Spynel. Une partie
réagit au toucher avec un petit son.

## 6. Le personnage

- Feuille validée : `genere/perso-feuille-v1.webp` (« plus attachant » que la version ressemblante : on ne le
  corrige pas vers le réalisme). Cheveux bouclés, lunettes rectangulaires sombres, chemise blanche aux manches
  retroussées, pantalon sombre, baskets blanches.
- Pose neutre : `genere/perso-pose-neutre-v1.jpg`. Chaîne prévue : modèle 3D (TRELLIS.2) → squelette et animations
  (Mixamo) → rendu en planches de sprites dans Blender, visages en textures interchangeables (8 expressions).
- Dans le site, c'est un plan plat dont l'image change : une figure 2D dans un monde en volume.

## 7. Mouvement et caméra

- Le défilement pilote une caméra sur rail, de la rue au toit, avec une pause à chaque étage.
- Libre autour : rotation de ±40°, zoom, vue d'ensemble pour sauter à un étage, tout au clavier.
- Le défilement fait passer la journée (matin dans la rue, nuit sur le toit) : deux éclairages, jour et nuit,
  mélangés.
- Fin : la caméra recule et révèle que le quartier est une maquette posée sur la table à dessin du 1er étage
  (proposé, non encore validé).
- Mouvement réduit : fondus entre plans fixes, aucune rotation automatique.

## 8. Son

- Musique validée : `genere/musique-v1.mp3`, boucle afro mélo lo-fi, 80 BPM, 16 mesures (48 s), -14 LUFS.
  Elle sort d'une radio au 1er étage, spatialisée. Entrées et sorties toujours sur une fin de mesure.
- Bruitages réels générés sur ElevenLabs, jamais synthétisés en code ; rares et bas ; une variante par essai.
- Entrée « avec le son » ou « sans le son », puis deux réglages séparés : musique et bruits.

## 9. Contraintes techniques

- three.js sans React, WebGPU avec repli WebGL2. Lumière peinte dans les textures. Étage visité en détail
  complet, les autres simplifiés.
- Premier écran en HTML (image de la façade et nom) pour le LCP. Moins de 1,5 Mo jusqu'au rez-de-chaussée ;
  le reste se charge pendant la visite (à faire valider).
- Texte réel en HTML pour chaque étage (lecteur d'écran, référencement), une adresse par projet, un mode rapide.
- Seuils : LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1 ; Lighthouse mobile et desktop selon le `CLAUDE.md` global.
