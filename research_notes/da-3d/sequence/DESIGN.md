# Le plan-séquence · bible visuelle

Direction choisie par Spynel le 20 décembre 2026 (« Le plan-séquence »), parmi trois. Planche :
https://claude.ai/artifact/WdYCgX5XkhzKrLC8JSYikN. Image de principe : `../vision-2/cles/plan.png`.

## L'idée

Un seul mouvement de caméra, sans coupe, guidé par le défilement. Cinq tableaux composés comme des
illustrations, de la fin d'après-midi jusqu'à la nuit. Le visiteur ne cherche jamais quoi regarder :
chaque image est cadrée d'avance. Ses projets sont montrés dans le monde (écran, mur), jamais dans une
liste à côté.

| Tableau | Heure | Sujet | Ce qu'il montre |
|---|---|---|---|
| 1 · Le flamboyant | 17 h 30 | Spynel debout, de trois quarts, son zém et le flamboyant derrière lui | qui il est : nom, métier, ville |
| 2 · Le guidon | 17 h 45 | le téléphone fixé au guidon du zém, en gros plan | une interface qui défile pour de vrai (UI/UX) |
| 3 · Le mur | 18 h 15 | un mur d'affiches sous le lampadaire qui s'allume | identités et affiches |
| 4 · L'écran | 19 h | l'écran de l'ordinateur dans la nuit bleue | développement |
| 5 · Le départ | nuit | Spynel salue, le zém démarre | contact |

On construit un tableau à la fois, entier, montré en film avant de passer au suivant.

## Les seuls modèles

Personnage, zém, flamboyant, palmiers, lampadaire (générés, validés). Rien en blocs bruts. Tout nouvel
objet vient d'un générateur à partir de ses images validées, ou d'une bibliothèque de qualité, avec son
accord avant téléchargement. Le sol, le ciel et la lumière sont à nous.

## Couleur (six teintes)

| Rôle | Teinte |
|---|---|
| Ciel haut (sauge) | `#a9c6c4` |
| Horizon doré, brume | `#f2cfa0` |
| Sol (béton clair chaud) | `#d9c6ad` |
| Ombre (chaude, jamais grise) | `#8a6a55` |
| Accent naturel : le flamboyant | `#e2481c` |
| Accent : le zém | `#f2b51b` |

Interface : encre `#1c1a17` sur clair, crème `#f6f1e8` sur sombre. Aucune autre couleur.

## Matière et lumière

- Une seule matière : argile mate (rugosité 0,85 à 0,95), pas de reflets métalliques ajoutés.
- Soleil bas (11 à 14°), en contre-jour de trois quarts arrière : ombres longues vers la caméra, bords
  dorés. La nuit, le lampadaire et l'écran sont les seules sources.
- La lumière du décor est calculée dans Blender (Cycles) et cuite dans la texture du sol : ombres douces,
  occlusion au pied des objets. Seul Spynel a une ombre calculée en direct.
- Une brume dorée ferme l'horizon : jamais de bord de monde ni de vide gris.

## Caméra

- Hauteur d'homme (0,9 à 1,4 m), focale 35 à 45 mm. Jamais vue de dessus.
- Trois plans dans chaque image : premier plan, sujet, fond. Le sujet sur un tiers, l'autre côté laisse
  respirer le texte.
- Le défilement fait avancer la caméra ; une seule courbe d'accélération ; caméra qui respire (± 2 cm).

## Interface

- Le nom « Spynel » en Mourier, petit, en haut à gauche ; tout le reste en Lack, 13 à 16 px.
- Une phrase au plus par tableau, en bas à gauche. Bouton du son en haut à droite. Rien d'autre.

## Vie

Vent à rafales dans les arbres, pétales qui tombent, poussière dorée dans la lumière, Spynel qui suit le
curseur du regard, salue quand on le touche, parle de temps en temps. Le zém rebondit et klaxonne.
En mouvement réduit : rien ne bouge seul, le défilement reste.

## Son

Celui de l'îlot, validé : musique afro mélodique ElevenLabs, ambiance de quartier, bruitages rares et bas.
Rien avant un geste.

## Seuils

Lighthouse mobile et ordinateur ≥ 90, accessibilité 100, moins de 1,5 Mo, console propre ; captures
bureau, 390 px, clavier, mouvement réduit ; un film à vitesse réelle par tableau.
