# Charte · « Just mix it. » · Curious.

Seule source de style du film. Tout vient du site (`curious-kspynel.vercel.app`, code de Spynel, packaging et illustrations de Sergio Laskin).

## L'idée

**Le film se passe dans le yaourt.** Le site s'ouvre sur deux gouttes de coulis qui tombent dans un yaourt nature et s'enroulent : le film garde ce yaourt comme monde. La fenêtre du site flotte dedans, la caméra plonge dans l'écran et en ressort, et à la fin le tourbillon avale tout et redevient un yaourt nature : la boucle recommence avec les deux gouttes. La promesse du site, à la lettre : « une cuillère de mix dans un yaourt nature, on mélange, et c'est un dessert ».

Le site est **filmé, pas redessiné** : `outils/horloge.js` remplace le temps du navigateur par un temps virtuel, et `outils/tournage.py` pilote le vrai site image par image (pointeur, clics, survols). Le tourbillon WebGL, les lettres en gelée, la couture ondulée, le sachet qui pivote et le tapis entre les saveurs sont donc ceux du site, au pixel et à l'image près. Le monde autour de la fenêtre est le même shader (`swirl.js` du site), piloté par le film.

## Couleurs (CSS du site)

| Rôle | Couleur |
|---|---|
| Fond, le yaourt | crème `#FDF6E7` (le shader), crème du site `#FCEFD4` |
| Encre (titres, boutons) | vert `#1B4923`, profond `#11301A` |
| Lime | `#A4CE2B` vif, `#6DA215` feuille, `#387B27` moyen, `#F5FBEB` pâle |
| Cheese | `#F8C47B` vif, `#EE9D49` chaud, `#CA641C` moyen, `#8F3C0C` profond, accent `#BE5314` |

Une seule règle d'accent : le vert pour Key Lime Pie, l'orange pour Cheese Cake ; l'encre verte partout ailleurs.

## Polices (fichiers du site)

- **Bagel Fat One** : le titre « Tout devient dessert. », les noms des saveurs.
- **Bebas Neue** : le mot géant qui défile derrière le sachet.
- **Outfit** : l'interface, l'adresse.

## Matières et gestes du site (repris tels quels)

- Le **tourbillon** : rubans de coulis lime (à gauche) et cheesecake (à droite) qui s'enroulent dans la crème ; un œil calme sous le texte ; le pointeur remue la crème.
- Le **chargement** : deux gouttes tombent, éclaboussent, le coulis s'enroule, le logo naît au centre (×0,4 et −12° → ×1,06 → ×1), « Just mix it. » se resserre, puis le logo rejoint la barre.
- Les **lettres en gelée** de « dessert. ».
- L'**onde circulaire** qui ouvre un écran depuis le bouton cliqué.
- La **couture ondulée** entre les deux mondes, qui penche vers la saveur survolée.
- Le **sachet qui pivote** (face, trois-quarts gauche, trois-quarts droit).
- Le **tapis** : d'une saveur à l'autre, sachet, mot géant et ingrédients glissent ensemble.

## Caméra

- Dérive lente permanente (1 à 3 %/s) ; gestes de caméra de 0,4 à 0,9 s, courbe asymétrique (expo.out).
- Plongée dans l'écran : la fenêtre remplit le cadre ; recul : elle flotte dans le yaourt, ombre douce.
- Jamais d'aller-retour : un zoom franc dans un seul sens.
- Profondeur : le yaourt du monde est toujours plus calme sous la fenêtre (un œil, comme sous le titre du site).

## Formats

| Format | Appareil | Rush |
|---|---|---|
| 16:9 · 1920×1080 | fenêtre de navigateur | ordinateur 1440×900, densité 2 |
| 1:1 · 1080×1080 et 4:5 · 1080×1350 | fenêtre de navigateur | ordinateur |
| 9:16 · 1080×1920 | téléphone, doigt au lieu du curseur | téléphone 405×720 (9:16), densité 4 |

Une seule partition : les quatre films racontent la même chose au même moment.

## Interdits

Pas de titre ajouté par-dessus le site, pas de particules, pas de lueur, pas de fondu à taille finale, pas de décor qui ne vient pas du site. Le grain ne se pose jamais sur les visuels.
