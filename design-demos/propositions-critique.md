# Trois propositions après la critique du 10/10/2026

La critique remet en question trois décisions prises par Spynel. Rien ici n'est
construit : ce sont des directions, chiffrées quand c'est possible, avec ce
qu'elles coûtent et ce qu'elles font perdre. Les chiffres viennent du code et
des fichiers du dépôt, pas d'une estimation à l'œil.

## a. L'ouverture : le cercle tracé par le visiteur

Aujourd'hui : un mot d'accueil de 0,42 à 2,7 s, « Entourez-la. » à 3,1 s, un
cercle pointillé qui se dessine après 1,6 s d'hésitation et repasse toutes les
4,2 s, un geste tolérant (300° suffisent), « Passer » en 12 px en bas, et un
filet qui avance seul à 22 s. Le reproche : 2,7 s sans consigne, un bouton
qu'on ne voit pas, et un geste tenu que le clavier ne fait pas.

**A1. Garder le geste, dire la consigne tout de suite.** Le visiteur voit la
matière et, dès la première seconde, « Entourez-la. » avec le cercle pointillé
qui se dessine une fois sans attendre qu'on hésite ; « Passer » monte à la
taille du texte courant, cadré en pastille, et Entrée ou Échap le déclenchent
(c'est déjà le cas pour Échap, mais rien ne le dit : la pastille l'écrit).
Dans le code : trois délais dans `intro.js` (420, 2700, 3100 ms) et une règle
de style. Coût : une heure. Ce qu'on perd : le mot d'accueil n'a plus son
temps à lui ; on passe de « lis, puis agis » à « agis ».

**A2. Le site trace le cercle, le visiteur ne fait que cliquer.** La matière
dérive, un trait l'entoure seul en 1,5 s, la capsule se referme, et un seul
clic (ou Entrée) sur la pastille lance la plongée. Dans le code : la boucle
de tracé devient une animation de chemin sur le même SVG, le geste tactile
disparaît, le filet de 22 s aussi. Coût : une demi-journée, et la mémoire du
projet à mettre à jour (l'ouverture est une décision datée). Ce qu'on perd :
le seul moment où le visiteur fait quelque chose de ses mains ; la pastille du
titre n'est plus « la sienne ».

**A3. Les deux à la fois : le site commence le trait, le visiteur le finit.**
Après 1,2 s sans geste, le cercle pointillé se trace à 60 % puis attend ; un
doigt ou une souris qui prolonge le trait de quelques degrés le ferme ; un
clic sur la matière le ferme aussi (un geste tenu n'est plus obligatoire, et
le clavier a Entrée). Dans le code : `OBJECTIF` devient variable selon ce que
le site a déjà tracé, et le clic sur la matière compte comme un geste.
Coût : une demi-journée. Ce qu'on perd : un peu de la pureté de « c'est lui
qui dessine » — il termine, il ne commence pas.

**Recommandation : A3**, parce qu'elle garde le geste (la décision de Spynel)
tout en supprimant les trois reproches (consigne tardive, bouton invisible,
geste tenu), et qu'elle donne au clavier une vraie entrée sans ajouter un
second chemin.

## b. Les films du ruban

Aujourd'hui, toutes les présentations à l'écran jouent ensemble (Curious.,
Kôya et Crispy se suivent et tournent à trois), rien ne charge avant que la
carte soit à l'écran, puis l'en-tête du fichier seulement. Poids réel des
fichiers (`public/assets/projects/*/presentation-*`) :

| Carte | 1280 (ou 864) VP9 | 1280 H.264 | 720 (ou 540) VP9 | 720 H.264 | Affiche |
|---|---|---|---|---|---|
| Curious. | 4,13 Mo | 4,34 | 2,14 | 1,85 | 49 Ko |
| Kôya | 3,13 | 4,36 | 1,52 | 1,51 | 35 Ko |
| Crispy | 7,44 | 5,37 | 3,18 | 2,29 | 10 Ko |
| Vintage 16:9 | 8,21 | 5,41 | 3,63 | 2,06 | 137 Ko |
| Vintage 4:5 | 7,86 | 5,56 | 4,12 | 2,55 | 139 Ko |
| **Par passage** | **30,8 Mo** | 25,0 | **14,6 Mo** | 10,3 | 0,37 Mo |

(Un passage = le ruban parcouru en entier ; bureau = 1280, mobile = 720.)

**B1. Tout joue, mais en 960 sur bureau, et `preload="metadata"` pour les
voisines.** Le visiteur ne voit pas la différence : à 37 % de l'écran, une
carte de 1280 px est affichée à 500–560 px de large. Dans le code : encoder
cinq fichiers de plus (`design-demos/entrees/`, recette existante), ajouter
`960` à `data-tailles`, et dans `ruban.js` ne relever `preload` en `auto`
que pour les cartes à l'écran. Poids estimé par passage : **≈ 21 Mo** sur
bureau (le rapport mesuré 720/1280 donne un exposant de 0,65 sur la surface ;
960² / 1280² = 0,56 → × 0,69), **14,6 Mo** sur mobile, inchangé. Coût : une
heure d'encodage, trente lignes. Ce qu'on perd : rien de visible ; un tiers
du poids bureau seulement, et le mobile reste à 14,6 Mo.

**B2. Seule la carte visée joue, les autres montrent leur affiche.** Le
visiteur voit un film à la fois, celui qu'il regarde ; les voisines sont des
images (leur première image, donc sans saut au démarrage). Dans le code :
revenir à l'état d'avant le 06/10 dans `ruban.js` (une dizaine de lignes),
l'affiche reste. Poids par passage : au pire le même (chaque carte filmée
devient visée à son tour), en pratique moins (une carte traversée vite ne
charge jamais) ; surtout **un seul décodage** au lieu de trois sur un GPU
intégré. Ce qu'on perd : la décision du 06/10 (« toutes les vidéos visibles
tournent ensemble ») et l'effet de vitrine animée.

**B3. Les films à un tap : affiche, et lecture au clic.** Le visiteur voit
cinq affiches (0,37 Mo en tout) avec une marque discrète « film » ; un tap
lance le film sur la carte, un second l'arrête, et l'ouverture de la fiche
le joue en grand comme aujourd'hui. Poids par passage : **0,37 Mo**, plus
3 à 8 Mo par film demandé. Dans le code : `preload="none"` sans `src` tant
qu'on n'a pas tapé, un bouton invisible sur la carte (déjà cliquable : il
ouvre la fiche — il faudrait donc choisir : tap = film, « La fiche » = fiche).
Coût : une demi-journée. Ce qu'on perd : la vitrine qui bouge d'elle-même,
et un conflit à régler entre « tap = film » et « carte = fiche ».

**Recommandation : B1 maintenant, et mesurer**, parce qu'elle ne touche à
aucune décision prise et enlève un tiers du poids bureau ; si la 4G de
Cotonou reste le vrai public, B2 ensuite (un décodage, et le poids réparti
dans le temps), pas B3 qui change le sens du ruban.

## c. La ronde

Aujourd'hui : un bloc à part, huit compétences prouvées par un fait du CV et
portées par une pièce du ruban, en anneau sur bureau et, depuis ce matin, en
pile sur téléphone. Le reproche : « ruban, ronde, Curious. : trois fois des
images placées en 3D par le défilement ».

**C1. Le bloc à part, adapté (ce qui est fait).** Le visiteur voit la phrase
« Seul ou en équipe, du brief à la mise en ligne. » et les pièces qui
tournent autour, chacune avec sa preuve ; sur téléphone, une pile. Dans le
code : rien de plus. Coût : zéro. Ce qu'on perd : la critique reste vraie,
c'est une troisième scène d'images en 3D, entre deux autres.

**C2. Les compétences dissoutes dans les fiches, le bloc disparaît.** Le
visiteur ne voit plus de bloc « Compétences » : dans chaque fiche, une
pastille de compétence (« Direction technique », « Front-end »…) se colle
dans la phrase à côté des faits, avec sa preuve du CV en infobulle ou en
ligne, et le pied de la fiche garde la nature et le lien. Dans le code :
`fiches.py` reçoit la liste des huit couples compétence / preuve et les
distribue par fiche (huit pièces → huit fiches), `ronde.py` et `04-ronde.css`
partent, `ruban.js` perd la pause de fin (`QUEUE`) et la jonction. Coût : une
journée, et la page raccourcit d'un écran et demi. Ce qu'on perd : la phrase
« Seul ou en équipe… » n'a plus de scène ; la compétence n'est lisible qu'en
ouvrant une fiche (le visiteur pressé ne la voit jamais) ; et le choix de
Spynel du 06/10 (cette ronde parmi trois) est défait.

**C3. Une autre forme : la phrase qui se complète, sans image en 3D.** Le
visiteur voit la phrase seule au centre ; à mesure qu'il descend, chaque
compétence vient se coller dans la phrase comme une pastille de fiche (le
même objet, le même geste de « collage » que les fiches), et sa preuve
s'écrit en dessous, en une ligne, une à la fois ; les pièces du ruban ne
servent plus que de vignette dans la pastille (un petit visuel, comme les
« yeux » des fiches). Pas de profondeur, pas de rotation : du texte qui se
compose. Dans le code : `ronde.py` garde ses données, le script devient un
compteur de défilement sur huit états, le CSS tombe à un tiers. Coût : une
journée. Ce qu'on perd : les images en grand dans ce bloc, et l'entrée
depuis le ruban (les pièces qui arrivent par la droite).

**Recommandation : C3**, parce qu'elle répond à la critique (plus de
troisième scène d'images en 3D), garde le bloc à part et sa phrase (la
décision de Spynel), réemploie un objet que le visiteur connaît déjà (la
pastille collée des fiches) au lieu d'en inventer un, et pèse moins que les
deux autres sur téléphone.
