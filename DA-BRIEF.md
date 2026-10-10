# Landing page — direction artistique et blocs

Branche `landing-2026`. Une seule page. On construit un bloc a la fois.

```
node ./node_modules/vite/bin/vite.js --port 5190     # `npx vite` prend une version hors projet
node ./node_modules/vite/bin/vite.js build
```

## L'idee

**Une phrase au centre, le travail qui circule autour.**

Le site n'annonce pas le travail : il le fait passer. Une seule phrase tient le
centre de l'ecran, et les realisations defilent sans fin sur deux courbes, dans
les coins laisses libres. Elles descendent du haut pour se fondre dans le coin
droit, et partent du bord gauche pour se fondre en bas. La vitesse du defilement
de la page devient la vitesse du flux.

Trois voix, jamais plus :

| Voix | Ce qu'elle est |
|---|---|
| le decor | encre ou papier, aucune couleur propre |
| la phrase | Instrument Serif, un seul poids, tres grande |
| le travail | les visuels des projets, seule vraie couleur de la page |

## Les valeurs

| Axe | Papier | Encre |
|---|---|---|
| Fond | `#F2F2EF` | `#0E0E0F` |
| Texte | `#161616`, contraste 16,1 | `#ECECE8`, contraste 15,8 |
| Attenue | `#63635F`, 5,4 | `#9B9B96`, 7,0 |
| Traits | `#8C8C87`, 3,0 — jamais du texte | idem cote encre |
| Action | encre, papier dessus | papier, encre dessus |

Aucun accent : `--accent` vaut l'encre. La couleur vient des visuels, jamais de
l'interface. Les deux modes suivent la preference systeme, avec une bascule dans
la barre, retenue d'une visite a l'autre.

| Role | Police | Source |
|---|---|---|
| Affichage | Instrument Serif, regulier et italique | Google Fonts |
| Texte | Instrument Sans, 400 a 600 | Google Fonts |

Les deux viennent de la meme famille : un seul accord, et une seule requete
de police. A auto-heberger avant mise en ligne.

## Les blocs

Le fil du site est **la plongee** : on entre dans la capsule du titre. La
matiere remplit sa cage, la camera avance vers elle, et on passe au travers ;
le reste du site se passe a l'interieur de la matiere — un monde sombre,
teinte par elle, ou le travail est expose. (La metamorphose — la matiere qui
prend la forme de chaque travail — a ete construite puis ecartee : « je
n'aime pas ». La lanterne reste gardee pour une autre occasion.)

| # | Bloc | Ce qu'il fait au visiteur | Sa mecanique propre | Etat |
|---|---|---|---|---|
| — | Chargement | occupe l'attente | la matiere libre | **fait** |
| 00 | Ouverture | il agit avant de lire | il trace le cercle | **fait** |
| 01 | Navigation | ne gene jamais | deux marques, l'encre suit le sol | **fait** |
| 02 | Hero | **premier pic** | la matiere en cage, les chaines autour | **fait** — l'evasion est retiree pour le moment |
| 03 | Le ruban | **second pic** : l'ampleur du travail, d'un coup | on plonge dans la pastille ; dix-huit travaux sur un ruban courbe, dans la matiere | **fait** |
| 03b | Les fiches | la vue en details d'un travail, sans quitter la page | **legere et immersive** : le visuel du travail plein ecran (film ou image, sa version floue remplit), la suite qui glisse par-dessus, la phrase a pastilles centree, la mosaique justifiee sans trou ; d'une fiche a l'autre, un fondu | **fait** (06/10/2026, cinquieme version, puis le visuel et la mosaique) |
| 04 | La ronde | ce qu'il sait faire, dit par l'idee du site : la phrase au centre, le travail qui circule autour | huit competences, dures et humaines, chacune prouvee par un fait du CV et portee par une vraie piece, en ronde 3D autour de « Seul ou en equipe, du brief a la mise en ligne. » ; la ronde se forme par-dessus la fin du ruban | **fait** (06/10/2026, choisi parmi trois, puis revu : « trop generique, sans reel sens ») — deux essais refuses avant : les quatre portes, les deux mains |
| 05 | Curious., en entier | **troisieme pic** : la preuve | du post au site : cinq temps, chaque piece suit son chemin | **fait** |
| 06 | Toi | le seul moment humain | du pixel a la photo : le portrait se resout, trois lignes s'allument | **fait** |
| 07 | Ecrire | **la fin, donc le souvenir** | la matiere descend, libre, et se pose dans la pastille du bouton ; contact et pied en une scene | **fait** |

**Structure revue le 05/10/2026** (« il manque beaucoup de choses pour que le
portfolio soit vraiment complet » : les competences, la vue en details de
chaque projet, le parcours), choix A parmi trois : **la fiche de chaque
travail** (une couche ouverte depuis le ruban : nature, annee, role, outils,
visuels, film ou prototype Figma, lien — dix-huit fiches, redigees
factuellement puis completees par Spynel ; **faites le 06/10/2026**, voir « 03b »), **Les deux mains** a la place de
« Ce que je fais », **Curious. en entier**, **Toi et le parcours** (le portrait
plus la frise datee du CV), **Ecrire**. A construire dans cet ordre, en
commencant par le bloc apres le ruban.

**L'ordre precedent avait ete valide le 05/10/2026** (choix A parmi trois) : ruban, ce que je
fais, un projet en entier, toi, ecrire — pic, relache, pic, moment humain,
fin. La planche (exploration a la loupe) est abandonnee : le ruban et sa
regle couvrent l'exploration. Le projet reconstruit est **Curious.** (le plus
recent, le plus complet, en ligne). Les blocs 04 a 07 d'avant ont ete
construits puis retires le 22/09/2026 ; ils restent lisibles dans
l'historique (commits `0fdd17e` et `0debdf2`) mais ne seront pas remontes
tels quels : chaque bloc doit avoir son scenario (voir la regle de Spynel du
19/09/2026 : « chaque session pensee pour avoir son experience unique »).

Trois regles tirees de ce qu'on sait de la lecture d'une page :

**On ne juge pas une page sur sa moyenne, mais sur son sommet et sur sa fin.**
Deux pics construits — l'evasion, puis la preuve — et une fin qui est une
scene, pas un formulaire.

**Apres un pic il faut relacher.** Une section longue et dense juste apres le
climax annule le climax. D'ou le souffle, et son unique phrase a la fois.

**Deux blocs qui partagent une mecanique n'en font qu'un.** L'habituation
efface le second. Chaque bloc a donc son geste propre — c'est la qu'est le
travail creatif, pas dans l'ornement.

## Le chargement

Il parait avant tout le reste, en ligne dans la page, et montre deja la
matiere — **libre**, jamais en capsule : la capsule est la fin de l'histoire,
et c'est le visiteur qui la dessine. Un trait fin dessous dit que ca travaille.

Il s'efface quand les polices sont pretes, jamais avant sept cents
millisecondes (un ecran qui clignote est pire qu'un ecran qui pose) et jamais
au-dela de deux secondes et demie. Sans JavaScript, il se leve seul au bout de
trois secondes et demie : rien ne doit pouvoir enfermer la page.

> Une version « aucune cage ne lui va » — des contours geometriques qui se
> tracaient autour de la matiere — a ete construite puis **rejetee** : des fils
> de fer gris lisent comme une demo de geometrie, pas comme cette DA. L'idee
> narrative n'etait pas en cause, son vocabulaire visuel l'etait. Elle reste
> dans l'historique au commit `cf63e0f`.

## Le decor du hero — une piece, une grande fenetre

Le hero recoit une illustration : une piece dessinee dans un style de serie
d'animation, **sans personnage**, et une grande fenetre au centre. Derriere
sa vitre passe une vue animee. Tout le texte du hero se pose sur la vitre.

La piece est generee hors du projet, avec une vitre en vert d'incrustation
`#00B140`. `design-demos/decoupe-fenetre.py` fait le reste :

- il **trouve la vitre** — la grande region verte centrale, meneaux compris
  — et ignore tout autre vert du decor : une plante reste une plante ;
- il la **rend transparente** avec un bord doux, et retire le reflet vert
  sur les pixels du cadre ;
- il **convertit la vue** en MP4 et WebM plus une image fixe : un GIF plein
  cadre pese dix fois plus, ne se met pas en pause et ne se decode pas au
  GPU. Sur le test, 628 ko de GIF sont devenus 17 ko de WebM ;
- il **ecrit la fiche dans la page**, entre les marqueurs `decor:fiche` :
  aucune requete, donc ni 404 en production ni decor qui arrive en retard.

Dans la page, le plan de l'illustration est dimensionne comme une image en
`cover`, mais c'est un bloc : la vue et le voile s'y placent en pourcentage
de l'image, et restent donc cales sur la vitre quel que soit l'ecran —
mesure a 2-5 px pres. Il deborde de 4 % pour que la secousse de l'evasion ne
decouvre jamais les bords. La nappe orange le recouvre entierement.

**Le voile.** Le texte est a l'encre foncee et la vue peut etre n'importe
quoi. Un voile doux, cale sur le bloc de texte reel et nul au bord de la
vitre, garantit la lecture sans eteindre la vue. `--voile` a 0 l'enleve.

**Les deux mondes.** Sans rendu de nuit, le decor se retire en mode sombre :
une piece creme sur un site noir casserait tout. En mouvement reduit, la vue
est une image fixe. Hors de l'ecran, la video est en pause.

**Tant que la fiche est vide, le hero reste exactement tel qu'il etait.**

## L'evasion — retiree

La scene au defilement ou la matiere s'echappait de la capsule a ete retiree
a la demande de Spynel, « pour le moment ». Le hero tient desormais en un
ecran. La forge qui dessinait la sortie image par image reste disponible :
`python3 design-demos/forge-evasion.py` regenere `js/data/evasion.js`, et
l'integration est dans l'historique (commits `a8a4772`, `602c8cd`).

## 03 — Le ruban

**La traversee.** Des qu'on descend, le hero reste en place une course de 90 %
d'ecran, le temps d'etre avale. La section du ruban commence en meme temps que
le hero (elle remonte de toute sa hauteur mesuree) : sa vue est collee des le
premier pixel, par-dessus le hero, decoupee a la forme de la capsule. Avant,
elle etait fixee puis devenait collee a l'arrivee de la section — une bascule
de position, donc une couche a refaire, a l'instant meme ou l'on arrive
(05/10/2026, « un petit glitch desagreable quand je viens sur la section »). Une seule matiere, un seul mouvement, lie au
defilement des le premier pixel :

1. la matiere **gonfle dans sa cage** : ce sont ses propres noyaux qui
   grossissent (jusqu'a 4,2 fois leur rayon, `GONFLE`), fondus par son filtre,
   coupes par la cage — c'est son bord a elle, pas un voile pose dessus. En
   meme temps, **la camera avance deja** : le hero grandit autour de la
   pastille jusqu'a 4,2 fois, les mots s'ecartent en passant, rien n'est mange ;
2. **elle s'ouvre** : un jour a la forme de la cage grandit en son centre et
   decouvre le ruban ; autour, la matiere vit toujours ; quand le jour atteint
   les bords, la paroi se voit un instant de l'interieur, un lisere chaud ;
3. **elle avale** : la capsule prend de l'avance et couvre l'ecran pendant que
   le hero s'efface.

La version d'avant (05/10/2026, « pas naturelle, pas belle ») posait un voile
plat qui se repandait sous le noyau net avec un bord flou, puis le perforait :
deux textures l'une sur l'autre, une tache, et 160 px de defilement ou rien ne
bougeait. Le voile n'existe plus ; la matiere de la traversee est celle du
titre. Un jour de deux pixels laissait passer un point de carte a travers la
vue « cachee » (les cartes portent leur propre visibilite) : la vue fermee
eteint aussi son monde.

**Le mur est le travail.** La couleur du travail qui passe au centre tient
**toute la section** — un lavis plein de sa teinte la plus coloree — et son
visuel, enorme et flou, passe par-dessus pour donner la vie et la matiere.
L'image seule ne suffisait pas : elle laissait du gris la ou le visuel est
pale, et la couleur ne tenait que la moitie de l'ecran. On ne floute pas une grande image — on agrandit une
minuscule (48 px de large, moins d'un kilooctet chacune :
`design-demos/mur-cartes.py`, attribut `data-mur`), et l'agrandissement fait
le flou. Deux calques se relaient en fondu, et le mur derive a contresens du
ruban — il deborde largement de l'ecran, sinon sa derive decouvre une
bande de sol sur le bord. Par-dessus, un lavis vertical garde le haut et le bas lisibles — le
contraste du texte a ete mesure sur les seize murs d'alors : 6,1 minimum le
jour, 4,9 la nuit — et le grain fin, sur le mur seulement.

Quatre fonds ont ete essayes et ecartes avant celui-la : une nappe d'eau
calculee (trop lourde), un fond entier qui prenait la couleur du visuel (le
changement sautait aux yeux), un halo pose dans chaque carte (redessine a
chaque image), et des formes de matiere floutees derivant dans le mur (« je
n'aime pas »).

**Six mouvements, choisis le 05/10/2026** (« améliore beaucoup »), un commit
chacun :

1. **le nom en titre** — l'en-tete tient sur une ligne discrete en haut ; le
   vrai titre est le nom du travail qui roule en bas ; les cartes prennent
   37 % de l'ecran au lieu de 33 en paysage ;
2. **un sol et un reflet** — chaque travail se reflete dessous, retourne,
   estompe (38 % de sa hauteur, `REFLET`), sans flou (un filtre force a
   re-tramer la carte a chaque changement d'echelle) ; la bande libre entre
   l'en-tete et le nom est mesuree a toute taille, reflet compris. Une carte
   qui joue reflete sa video : un second element video recoit le flux du
   premier (`captureStream`, un seul decodage, synchrone) ; sans capture
   (Safari), le reflet garde l'affiche (05/10/2026, « le reflet des videos
   doit aussi s'afficher dans le sol ») ;
3. **la lumiere sur le travail vise** — au defilement, jamais au survol : sa
   couleur rayonne sur le mur derriere lui (une lueur lissee par le script,
   pas par une transition ; sa couleur change en fondu entre deux calques,
   elle ne s'eteint jamais — eteinte puis rallumee, elle clignotait quand les
   cartes defilaient vite), son ombre se creuse, les voisines reculent d'un
   voile de sol a 12 % (sa propre couche, pour que le fondu se compose) ;
4. **la regle des dix-huit** — en bas a droite, un trait par travail, large
   comme sa carte, a sa couleur ; le courant haut et plein ; chacun un bouton
   qui y mene par le moteur de defilement, au clavier aussi. Pour cela,
   **chaque travail passe par le point de mire** : le premier a l'entree, le
   dernier a la fin (avant, le ruban partait du bord gauche et finissait au
   bord droit, et les trois premiers comme les deux derniers n'etaient jamais
   nommes) ; pendant la traversee, on voit le premier arriver par la droite ;
5. **le bord chaud** — le bord droit garde une lueur de la matiere traversee,
   dans le lavis (une couche plein ecran de plus coutait trois millisecondes) ;
6. **la couleur qui balaie** — quand le travail vise change, une vague de sa
   teinte traverse le mur de droite a gauche pendant le fondu ; une simple
   translation, composee seulement le temps de passer, et pas plus d'une par
   demi-seconde. Un masque anime sur
   le mur flou aurait repeint tout l'ecran a chaque image : ecarte.

Le prix, mesure (processeur ralenti quatre fois, defilement de 4 s, rendu
logiciel) : 23 ms par image avec les six, 18 sans ; a vitesse normale, egal
au bruit pres. Les vrais couts, corriges : une transition d'ombre large (la
carte repeinte trente fois), une transition de position relancee a chaque
image, un flou sur une carte qui change d'echelle, des calques plein ecran
permanents.

**Le ruban est plat a gauche et tourne vers la camera a droite.** Le travail
entre par le bord droit, au plus pres et au plus incline, puis se redresse en
glissant vers la gauche, s'aplatit et s'eloigne :

          ___________________
                             ╲
                              ╲     vu de dessus
                    ▓  ← la camera

Une crete a ete construite et refusee : le ruban venait de loin en tournant,
se presentait **de face et au plus pres** au point de mire, puis repartait
— le travail etait alors a son plus grand quand il etait le plus lisible
(465 px de face au lieu de 297). « Non, remets l'ancien modele de defilement
des images. » C'est donc le virage qui reste, et la carte est a son plus grand
a l'instant ou elle entre par la droite.

Chaque travail **pose une ombre** sur le mur, avec un lisere : sans elle,
c'est une image collee sur une couleur ; avec, c'est un objet accroche.

Un rythme a ete essaye (le ruban ralentissait presque a l'arret sur trois
travaux marques) puis retire : « remets l'animation au scroll comme c'etait ».
Le defilement est donc regulier ; un travail large reste a l'ecran plus
longtemps qu'une affiche etroite, simplement parce qu'il est plus large.

**Deux sites en ligne, avec leur presentation filmee** (05/10/2026) : Curious.
(landing page d'un mix pour yaourt, `curious-kspynel.vercel.app`) et Koya
(site vitrine d'un restaurant de Cotonou, `koya-drab.vercel.app`). Ils sont en
positions 4 et 5, pas 1 et 2 : le ruban avance deja pendant la traversee, et a
l'entree le point de mire tombe sur la quatrieme carte (mesure avec leurs
cartes larges) — les premieres ne sont jamais nommees. Quand leur carte est visee, sa presentation se joue
dessus, muette, en boucle, sans commandes (`data-video`), et le lien « Voir le
site » apparait sur la ligne de la nature du travail (`data-lien`) — pas sur
une ligne de plus : elle faisait remonter le nom sous les grandes cartes des
ecrans courts. Rien ne charge avant que la carte soit a l'ecran (alors
l'en-tete du fichier seulement), et le plus leger qui passe est choisi : VP9
quand le navigateur le lit, sinon H.264 ; 720 px sous 900 px de large, 1280
au-dessus — 1,6 a 4,6 Mo au lieu de 61 et 124 Mo pour les captures brutes
(`design-demos/entrees/videos/`, hors de `public/`). Chaque video est coupee
pour **partir sur son hero pose** et son affiche est exactement sa premiere
image : le fondu de l'affiche a la video ne se voit pas. Avant, Curious
s'ouvrait sur un ecran creme vide et Koya sur une autre diapositive — a
l'entree dans la section, la carte visee changeait d'image d'un coup : c'etait
« le glitch quand je rentre ». En pause, la video revient au depart pour la
meme raison. Sans script ou en
mouvement reduit, la planche montre la video avec ses commandes a la place de
l'image, et le lien dans la legende.

**Les films de Vintage Benin** (05/10/2026, `design-demos/films/vintage/`, montes
en code par Spynel, 32 s, quatre formats, voix et musique) sont sur le ruban
comme Curious et Koya, muets : le 16:9 sur la carte « Vintage » (web design),
le 4:5 sur « Vintage Social » (son format exact), chacun avec le lien vers
`vintage-benin.shop`. L'affiche de la carte est la premiere image du film, qui
boucle sans couture. Les tailles encodees sont par carte (`data-tailles` :
1280/720 pour le 16:9, 864/540 pour le 4:5) ; les sources restent dans
`design-demos/films/vintage/out/livraison/`, non versionnees. La version avec
son n'est pas servie : dans le ruban, c'est le site qui bouge, pas un lecteur.

**Le film de Mr Crispy** (06/10/2026, `design-demos/films/crispy/`, monte en
code par Spynel d'apres sa maquette Figma, 30 s, 16:9, muet) est sur la carte
« Crispy » comme les autres, coupe de 2,1 a 28,8 s pour que la boucle tienne
sur le logo (recette dans `design-demos/entrees/LISEZ-MOI.md`), et en
presentation dans sa fiche.

**Le ruban sur telephone, revu** (06/10/2026, « je n'aime pas du tout la
responsive de la section realisations ») : la camera recule et le virage
s'adoucit en portrait (`P` 1,6 W au lieu de 1,1, `tm` 0,82 au lieu de
0,95) — une carte qui doublait de taille au bord droit mangeait l'ecran et
celles du milieu restaient minuscules (195 px) ; elles font 257 px sur 390.
L'en-tete tient sur une ligne (la phrase « Chaque marque, sa propre forme »
attend le paysage) ; le pied se plie en grille : le nom et sa ligne sur
toute la largeur, la marque et la regle cote a cote dessous.

**Toutes les presentations a l'ecran jouent ensemble** (06/10/2026, « je
veux que toutes les videos visibles sur l'ecran tournent ensemble ») : avant,
seule la carte visee jouait. Curious, Koya et Crispy se suivent sur le ruban
et tournent a trois ; une fiche ouverte les met en pause. Et **toute carte a
l'ecran se clique** pour ouvrir sa fiche — pas seulement la carte visee ;
sans effet de survol (refuse le 23/09/2026), seulement le curseur. A la
fermeture, le ruban rejoint le travail lu.

Dix-huit travaux reels, **tous a la meme hauteur**, chacun a son format — rien
n'est rogne — et leur centre sur la meme ligne : le haut et le bas du ruban
dessinent deux courbes continues. Un decalage vertical calcule par carte les
cassait en escalier, il a ete retire.

Chaque carte est un panneau plat dont **les deux bords touchent la courbe** —
centree dessus, une carte large enfoncait ses bords derriere et ouvrait un
trou entre elle et sa voisine : c'est ce qui rendait les ecarts inegaux.

Le defilement fait glisser le ruban vers la gauche, en continu depuis le haut
de la page ; on le suit avec 75 ms de retard. Tout se rejoue a l'envers. A
l'entree, le premier travail est au point de mire (42 % de la largeur) ; a la
fin, le dernier.

**Aucun effet au survol** : il a ete essaye (la carte avancait, un reflet la
balayait) et retire — « ça se marie tres mal avec l'ux de la session ».

**Ce qu'on regarde est nomme en bas a gauche** : le compteur, le nom du
travail en tres grand — il roule lettre a lettre quand la carte change — et sa
nature. Les legendes des cartes s'effacent dans la scene : l'information vit
en bas. En haut a gauche, « Realisations », la phrase et les annees.

**La barre reste, accordee au monde.** Elle prend l'encre du lieu — sombre sur
le mur clair, claire la nuit — et garde son action et son theme. Trois menus
portes par la matiere ont ete construits et refuses (la capsule qui s'allonge,
la matiere qui avale l'ecran, les gouttes qui montent) : « remets la navbar
comme avant, mieux adaptee a cette session ». La matiere reste en bas a
gauche, vivante, comme signature (`js/lib/matiere.js`) : elle derive, cogne
ses parois, vient voir une main lente et fuit une main brusque.

En portrait, le texte du bas prend toute la largeur : le ruban mesure la bande
libre et s'y loge, legendes comprises, au plus fort de son grossissement. Sur
un telephone court, la phrase de description est retiree de l'ecran (les
lecteurs d'ecran la gardent).

Sans script ou en mouvement reduit : une planche sombre, les memes cartes a
plat, a leur format, avec leurs legendes, et la barre reste. Sonde :
`python3 design-demos/verifie-ruban.py [sortie] [largeur hauteur] [schema]` —
elle teste ce qui est vraiment peint sous chaque ligne de texte, pas les
boites.

## 03b — Les fiches, legeres (06/10/2026, cinquieme version, puis le visuel et la mosaique)

**Retouches du 06/10/2026 tard** (« justifie toujours le texte au centre ;
chaque projet toujours represente par un visuel en haut, meme sans film ;
pas de zones vides, tout l'espace optimise ; le visuel du haut doit occuper
l'espace, plus immersif, avec une transition fluide vers la description ») :

- **le visuel en haut, plein ecran** : le film, ou sinon l'image de la carte
  du ruban (`fiches.py` la lit sur la carte) ; **entier, centre, jamais
  rogne**, et derriere, **la meme image floue qui remplit l'ecran**
  (`.fiche__fond`) — un portrait sur un ecran large n'a plus de vide a ses
  cotes. En haut, un voile de sol garde le compteur lisible ; en bas, le
  visuel fond dans la couleur de la suite ;
- **la transition vers la description** : le visuel est colle en haut
  (`sticky`) ; la suite — la phrase, la mosaique — **glisse par-dessus**
  sur le fond, coins arrondis, et a mesure qu'on descend le visuel
  **recule** : il descend un peu, retrecit, s'efface (`--p`, pose par le
  script sur le defilement de la boite) ;
- **la phrase est centree** ;
- **les pages entieres, epinglees** (06/10/2026 tard, « on doit venir en
  bas d'abord afin que l'image soit bien positionnee sur la fenetre avant
  de commencer a scroller dans l'image pendant que je continue a scroller
  sur la page ») : plus de cadre a faire defiler a la main. Le cadre (72 %
  de la hauteur) arrive a sa place dans la fenetre, **s'y colle**
  (`position: sticky`), et c'est le defilement de la page qui fait defiler
  l'image dedans (`--d` en pixels, pose par le script) jusqu'a la fin ;
  puis le cadre repart avec la page. La case fait la hauteur de l'image
  entiere : la course du collage est exactement ce qu'il reste a voir. Une
  page qui tient dans le cadre n'est pas epinglee. La legende est au-dessus
  du cadre. Sans script : le cadre a faire defiler.
- **le visuel du haut, revu** (meme soir, « c'est flou, on ne voit pas tout
  le visuel, visuellement ce n'est pas joli ») : l'image floue derriere est
  retiree ; le visuel est **entier, jamais rogne**, aussi grand que la bande
  le permet, centre sur **un lavis de la couleur du travail** (comme le mur
  du ruban), coins arrondis, ombre. Il etait en plus **coupe en bas** sur
  les fenetres larges : un `height: auto` sur une video positionnee se
  resout a sa hauteur intrinseque et ignore `bottom` (piege 97). Sa taille
  vient maintenant de `width: min(100%, bande × ratio)` et `aspect-ratio`.
- **la mosaique justifiee** (`dispose` dans `fiches.js`) : des rangees qui
  remplissent exactement la largeur, de hauteur variable — on choisit les
  coupes par programmation dynamique pour que chaque rangee, mise a la
  largeur, soit proche d'une hauteur cible (300 px, 170 sur telephone, de
  0,5 a 2,3 fois) ; la derniere rangee remplit aussi ; les pages entieres
  gardent leur rangee ; sans script, les rangees a hauteur egale du flex.
  Une legende ne s'affiche pas sous une tuile de moins de 160 px. Mesure :
  toutes les rangees des 18 fiches font la largeur a 2 px pres, a 390,
  1280 et 1440.


**Le haut de la boite, apres la critique du 10/10/2026** (« la phrase
passe sous 05/18 et Fermer ; sur mobile Voir le site recouvre Fermer ») :
le compteur et « Fermer » sont sur **un degrade de sol, le miroir du
pied** (`linear-gradient(to bottom, var(--fond) 55%, transparent)`,
4,7 rem en tout ; plein sous les mots, puis fondu) : la phrase, ses
pastilles et la mosaique passent dessous et s'effacent dans le sol. Le
visuel du haut commence a 5,4 rem, il reste entier sous le fondu. Et la
suite prend 6 rem de retrait en tete (5,6 sur telephone) : une fois
glissee par-dessus le visuel, sa premiere ligne est a 96 px (90 a 390),
sous la barre de 81 (76). Mesure par `elementsFromPoint` sur quinze
points de « Fermer » et du compteur, a quatre positions de la boite
(la suite qui couvre, 900, 1500, 2400 px), clair et nuit, 1440 et 390 :
aucun element de la fiche au-dessus ; le pixel peint a cote de
« Fermer » est le fond de la boite a toutes les positions.

**La quatrieme version (la carte qui s'ouvre) a ete refusee** : « je
preferais l'ancienne fiche encore, celle-ci est trop encombree, je veux
quelque chose de light pro et avec l'ancien style de la description ». Et
« le controleur de la video ne doit pas s'afficher ». D'ou cette version,
qui repart de la deuxieme (la boite, le film, la phrase a pastilles, toutes
les images) et enleve tout ce qui chargeait :

- **la boite** : le sol, teinte a 12 % de la couleur du travail, et rien
  d'autre — plus de mur en image, plus de lavis, plus de matiere ;
- **le film en grand**, muet, en boucle, **sans commandes** (c'est une
  presentation, pas un lecteur) ; les versions avec le son des deux films
  Vintage sont retirees du depot, inutiles sans commandes ; le film de
  Crispy est la ;
- **la phrase a pastilles**, inchangee : les faits colles sur les mots, les
  petits visuels glisses entre eux qui menent a leur grande version, le
  lien en pastille d'encre ;
- **toutes les images, a plat** : rangees a hauteur egale (flex), sans
  inclinaison, sans reflet, sans pastille collee ; une legende discrete
  dessous, en capitales douces ; les pages entieres dans un cadre a faire
  defiler ;
- en haut, le compteur qui roule et « Fermer × » en texte ; en bas, la
  nature, le lien, deux fleches cerclees ;
- **d'une fiche a l'autre** (fleches, touches gauche et droite, balayage) :
  le contenu s'efface en montant un peu (0,23 s), la suivante revient d'en
  bas (0,45 s), le compteur roule, la teinte du sol change en fondu. Plus
  de vague. A la fermeture, le ruban rejoint le travail lu s'il n'y est
  pas deja.

Sans script ou en mouvement reduit : une annexe apres la planche, chaque
legende y mene. Textes dans `design-demos/fiches.py` ; sonde
`design-demos/verifie-fiches.py W H schema [reduit] [carte]`.

### La quatrieme version : la carte qui s'ouvre (06/10/2026, refusee)

Trois versions refusees le meme jour : la phrase a pastilles avec sa grille
(« trop generique, ca manque d'UX »), le film sur le mur avec le deballage
et la vague (« trop charge visuellement, les transitions entre elles ne
sont pas ouf »), puis l'immersion et les trois dispositions (meme avis).
Choix de Spynel parmi trois directions (la carte qui s'ouvre, le dossier a
feuilleter, le strict minimum) : **la carte qui s'ouvre**, recommandee.

**Une seule mecanique, celle qu'il a validee : le ruban.** La fiche n'est
pas une boite par-dessus le site : c'est **la carte visee qui grandit**
jusqu'a remplir la bande libre entre l'en-tete et le nom, dans le meme
monde — meme mur, meme sol, le nom deja en bas, la regle deja la, les
autres cartes effacees. Le film reprend la ou la carte en etait (et la
carte reprend la ou la fiche en est a la fermeture) ; ses commandes
viennent une fois la carte ouverte ; les deux films Vintage sont la
version avec le son, muette tant qu'on n'active pas le son. En
descendant dans la fiche (elle defile en elle-meme, la page ne bouge pas,
le contenu s'efface sous l'en-tete et sous le nom) : **trois lignes de
texte** et le lien, puis **les images une par une**, pleine largeur, une
legende discrete dessous, sans pastille, sans inclinaison, sans reflet ;
les pages entieres dans un cadre a faire defiler.

**D'une fiche a l'autre, c'est le ruban qui bouge** : la carte se referme
(380 ms), le ruban avance d'une carte a son rythme (0,85 s : son nom
roule, sa couleur balaie, par `ruban:aller` avec `duree` et `apres` —
`scrollTo` de Lenis rappelle a l'arrivee), un souffle (140 ms), et la
carte suivante s'ouvre (550 ms). Fleches en haut a droite (au bord de la
bande en portrait), touches gauche et droite, balayage au doigt, et la
regle du ruban elle-meme (une fiche ouverte, ses traits passent par
`fiche:aller`). **Fermer**, c'est le bouton « La fiche » du ruban, qui dit
« Fermer » tant qu'elle est ouverte (le plus devenu croix), ou Echap ; le
focus revient d'ou il est parti, et le ruban est sur la fiche lue.

Sans script ou en mouvement reduit : une annexe apres la planche, chaque
legende y mene (`#fiche-N`). Le texte des dix-huit fiches est dans
`design-demos/fiches.py` (factuel ; Spynel complete). Sonde :
`design-demos/verifie-fiches.py W H schema [reduit] [carte]`.

Pieges : `scrollTop = 0` sur un element `display: none` ne fait rien — la
fiche suivante s'ouvrait avec le defilement de la precedente ; montrer la
vue d'abord. Et un media a hauteur fixe + `aspect-ratio` deborde en
largeur sur un telephone : `width: min(100%, bande * ratio)`, `height:
auto`, l'un ou l'autre contraint.

### Les versions precedentes (06/10/2026)


**Troisieme passe, le 06/10/2026 tard** (« ameliore l'immersion des fiches,
et pour les dispositions sois encore plus creatif ») :

- **le mur est present** : le lavis de sol est plus leger (58 a 78 % au lieu
  de 80 a 90 %), la vignette du travail, enorme et floue, est a 78 % et
  **bouge avec le defilement** (`--par`, 7 % de la course, posee par le
  script) ; le film prend toute la largeur ;
- **la matiere suit dans la boite** : la meme que dans le titre et au pied
  du ruban, en bas a gauche, **a la couleur du travail** (`--forme-a/b`
  tirees de `--teinte`), vivante (`creeMatiere`, reveillee a l'ouverture,
  endormie a la fermeture) ;
- **trois dispositions, selon la nature du travail** (`DISPOSITION` dans
  `design-demos/fiches.py`) : **au sol** pour les ecrans (NextGen, Curious.,
  Koya, Crispy, Vintage, Arbitra) — chaque image debout avec **son reflet**
  dessous, comme les cartes du ruban (`.fiche__sol`) ; **au mur** pour les
  affiches et les photos (BDE, Halloween, Vintage Social, Design Lab, Scan
  360, In Haircare) — epinglees, chacune penchee a sa facon (`--pente`),
  serrees, l'une sur l'autre, avec de l'ombre ; **la planche** pour les
  identites (Snaki, Zitawi, ArbitraChain, Ilot Foncier) — la premiere image
  en grand sur toute la rangee, les autres dessous ;
- **le deballage, revu** : les premieres rangees (jusqu'a 0,7 ecran sous le
  film) sortent du film ; les suivantes montent du sol, d'un peu plus bas que
  leur place ; une image est posee des que son haut atteint les deux tiers
  de l'ecran (`PORTEE` 0,3) — avant, elles volaient trop longtemps et
  passaient par-dessus les rangees du dessus ;
- une legende qui ne tient pas sur son image (une affiche en bout de rangee
  sur un telephone) s'efface (`@container (max-width: 150px)`).


**La critique de Spynel sur la premiere version** (phrase a gauche, grille
d'images a droite) : « trop generique, ca manque d'UX, la maniere dont les
images sont affichees a droite n'est pas tres creative ; je veux que tout
soit plus beau a voir ensemble, affiche bien toutes les images du projet,
les videos c'est juste en guise de presentation globale ; et une
transition parfaite et marquante d'une fiche a l'autre ». D'ou la
version actuelle :

- **le film en grand sur le mur** teinte, avec son reflet sur le sol (le
  reflet suit la lecture par `captureStream`, comme sur le ruban) : c'est
  la presentation globale ; les deux films Vintage ont leur son ;
- **la phrase a pastilles** dessous, centree (inchangee dans son principe) ;
- **toutes les images du travail**, a leur format, en rangees a hauteur
  egale qui remplissent la largeur (flex : `flex-grow` et `flex-basis`
  proportionnels au ratio, une cale pour la derniere rangee), legende en
  pastille collee ; les captures de pages entieres (Vintage, Arbitra, Koya)
  se lisent dans leur cadre, a faire defiler, sans rien couper. 184 images
  en tout, dont 90 ajoutees ce soir depuis `public/Projets` (`plus-NN`,
  600 et 1200 px ; Vintage Social en a 68) et quatre captures des sections
  du site Koya ;
- **le deballage** : au defilement de la boite, chaque image part du
  centre du film (ou de la phrase), petite et penchee, et vole a sa place
  quand sa rangee approche — comme on deballe un dossier ;
- **d'une fiche a l'autre** sans fermer : fleches en bas, touches gauche et
  droite, balayage au doigt. **La vague** — la couleur du travail suivant
  balaie l'ecran d'un bord a l'autre (0,9 s), la fiche change dessous
  quand elle couvre tout, le compteur roule comme le nom du ruban, le mur
  change de teinte ; la fiche qui part est poussee, celle qui arrive vient
  du bord oppose. A la fermeture, si l'on a change de fiche, **le ruban
  rejoint le travail qu'on lisait** (`ruban:aller` avec son rang) ;
- en haut, le compteur et fermer ; en bas, la nature, le lien, les
  fleches, sur un degrade de sol.

Le texte qui suit decrit la premiere version, dont la phrase a pastilles
est gardee.

### La premiere version (06/10/2026, matin)

**Une fiche est une phrase.** Chaque travail a sa vue en details, ouverte
depuis le ruban — un clic sur la carte visee, ou « La fiche + » a cote du nom —
dans une boite qui prend tout l'ecran et garde le monde de la matiere : le
sol, l'encre, et le mur a la teinte du travail (son lavis, sa vignette
agrandie, sous un voile de sol). La fiche n'est pas un gabarit titre + liste
+ galerie : c'est **une seule phrase** dans la police d'affichage, et tout ce
qu'on sait du travail vit dessus — les faits sont des **pastilles collees sur
les mots** (la nature, l'annee, l'outil, le role ; la couleur du travail,
chacune penche a sa facon), les **visuels sont glisses entre les mots**, en
petit, droits, et menent a leur grande version dessous ; le lien du site ou
du prototype est une pastille d'encre. Dessous, les visuels en grand, droits
dans une grille, chacun avec sa legende en pastille collee sur son bord ; le
film avec ses commandes (les deux films Vintage y ont **leur son**,
`film-son-*.mp4`) ; pour Curious., la boucle du chargement (le coulis qui
s'enroule) se joue d'elle-meme. A l'ouverture, la phrase monte et ses
pastilles se collent une a une, dans l'ordre ou on les lit.

Les references de Spynel (06/10/2026, « sois vraiment creatif pour chaque
session, inspire-toi de la creativite de ces sessions ») : cinq images ou
**les mots et les images vivent sur le meme plan** — des pastilles collees sur
les phrases (« Who we are : we build *brands* that feel intentional »,
« Design that makes people look twice » avec ses stickers UI/UX, Illustration,
3D), des photos glissees dans une phrase (« Think. Shoot. Design. »), des
cartes avec leur pastille en ronde autour d'un titre (« Together, we can »),
des cartes qui gravitent autour d'un portrait (Mindly). La fiche en tire la
phrase a pastilles ; le bloc competences en tirera le sien.

Les faits viennent des visuels eux-memes, du CV et des sites (Curious.,
Koya) ; rien d'invente. Les dix-huit textes sont a relire et completer par
Spynel : `design-demos/fiches.py` les regenere depuis ses donnees (dossier,
phrase, visuels, liens) et se relance sans doublon. Les annees de deux cartes
contredisent leurs affiches (Chill Guy : « 29 mars 2025 » sur l'affiche, 2026
sur la carte ; Design Lab : affiches datees fevrier-mars 2026, carte 2025) :
a trancher par lui.

Mecanique : `js/sections/fiches.js` (une `<dialog>` modale, `data-lenis-prevent`,
Lenis arrete ; Echap et le bouton ferment avec un fondu ; la fiche retourne a
sa place, ses films en pause, le focus revient d'ou il est parti), le ruban
demande l'ouverture par `fiche:ouvrir` (`ruban.js`). Sans script : les fiches
sont une annexe apres la planche, et chaque legende y mene (« La fiche »).
Mouvement reduit : pas d'animation, la planche et ses liens. Sonde :
`design-demos/verifie-fiches.py W H schema [reduit] [carte]`.

## 04 — La ronde (06/10/2026, revue le soir, puis la jonction refaite)

**Troisieme passe, le 06/10/2026 tard** (« c'est vilain, la transition n'est
pas fluide et naturelle » : la ronde se formait pendant que le nom et la
regle du ruban etaient encore la, et la preuve s'ouvrait sur l'image) :

- **la jonction est une continuite, pas une superposition** : a la fin de
  sa course, **le ruban continue de filer** vers la gauche (sa course
  s'etend sur la pause `QUEUE`) et **ses textes s'effacent les premiers**
  (sur 40 % de la pause) ; **les pieces de la ronde arrivent par la droite
  sur la ligne du ruban** (`--ruban-cy`, le centre de ses cartes), a la
  file, comme ses dernieres cartes ; elles **glissent d'abord sur cette
  ligne** (x avec `ee`), puis seulement **descendent prendre leur place**
  dans la ronde (y et echelle avec `smooth(0.4, 1)`) ; le sol monte entre
  15 et 78 % de la pause, la phrase se leve a partir de 60 %, l'etiquette
  « Competences » parait a 80 % ; la section ne prend la main qu'une fois
  en place (`pointer-events: none` sur la section, `auto` sur la vue hors
  entree) ;
- **la preuve est un carton a cote de la piece**, jamais dessus : a droite
  de la piece de devant, ou a gauche si elle est dans la moitie droite de
  l'ecran (`data-droite`) ; en portrait, sous la piece, centre ; cachee tant
  que la ronde arrive ;
- la phrase tient en quatre lignes (3,6 rem au plus, 24 ch) et l'ellipse
  est un peu plus haute (0,265 H) pour que la piece de devant passe
  dessous.

Piege : mesurer la boite des pieces par `getBoundingClientRect` a
l'initialisation (page en haut) donnait un depart a 4 500 px au-dessus ;
`offsetTop`/`offsetHeight` par rapport a la vue collee, pas le rectangle.


**En portrait, la pile** (10/10/2026, apres la critique : a 390 les huit
pieces se chevauchaient, « IA generative » se cachait derriere Vintage,
les cartons de preuve debordaient de l'ecran) : l'anneau est abandonne
sous la phrase. Les huit pieces font **une pile verticale pilotee par le
defilement** : une place chacune (la moitie de l'ecran : l'image a 20 svh,
sa pastille, son carton), la pile monte avec la page sur 2,2 ecrans de
course (1,6 en paysage), et **la piece au centre de l'ecran est devant**
(`data-devant`, sa preuve s'ouvre dessous, centree, jamais plus large que
l'ecran moins les gouttieres). Une piece qui remonte s'efface sous la
phrase avant de la toucher (opacite de 1 a 0 entre un cinquieme et la
moitie d'une place), la suivante attend en bas de l'ecran. Effacee, elle
ne se touche pas (`pointer-events: none`) mais reste dans l'ordre du
clavier : **la piece qui recoit le focus vient au centre** (le defilement
par le moteur, 0,6 s), Tab et Maj+Tab remontent et descendent la pile.
L'entree depuis le ruban ne change pas : les pieces arrivent par la
droite sur la ligne du ruban, puis descendent prendre leur rang (les
rangs du bas sortent de l'ecran). Le paysage ne change pas : la branche
de l'ellipse et son CSS sont intacts, et deux captures sous horloge
factice (ancien `ronde.js` servi par interception, puis le courant), a
1440 x 900 et 1421 x 629, quatre positions, ne different d'aucun pixel.
Mesure a 390 x 844, 360 x 780 et 430 x 932, cinq positions : aucun
rectangle de piece visible n'en coupe un autre, aucune pastille n'en
coupe une autre, chaque carton visible tient dans [0, largeur], la
preuve de devant est entiere a l'ecran et sous aucune autre piece. Sonde
dans le journal de la critique (`ronde-pile.py`) ; `verifie-ronde.py` et
`verifie-jonction.py` a 390 passent, mouvement reduit : la planche a plat.
Piege trouve en passant : la vue collee etait en `overflow: hidden`, donc
un conteneur de defilement, et le focus clavier sur une piece hors de la
vue faisait defiler la vue elle-meme (son contenu remontait et le mur du
ruban paraissait dessous) ; elle est en `overflow: clip`, meme rendu.

**Revue le soir** (« peut encore etre mieux en termes d'UX, trop generique
sans reel sens, et ce n'est pas ca qu'on appelle soft skill ») : ce qui
tourne n'est plus des realisations avec leurs outils, mais **huit
competences, dures et humaines, chacune prouvee par un fait du CV** et
portee par une vraie piece du ruban (choix de Spynel parmi trois :
cette ronde, les stickers sur une phrase, les competences dans le
parcours). Dans l'ordre de la phrase « Seul ou en equipe, du brief a la
mise en ligne. » : direction technique (CTO et lead developer de Vintage
depuis octobre 2025), autonomie (stage de design a distance chez MindTech,
sept.-dec. 2025 ; Curious. seul du post au site), en equipe
(vice-president de TEKBOT, assistant du Hub d'innovation d'Epitech :
ateliers, hackathons, campagnes du BDE), UI/UX (Figma, prototypage,
motion), front-end (JavaScript natif, React, Tailwind, GSAP), back-end
(Node.js, Python, C et C++, MongoDB ; le suivi des prets et des stocks du
Hub), marque et contenu (identites, affiches, marketing digital), IA
generative (prompt engineering : le shooting In Haircare). La pastille de
la piece de devant s'ouvre sur sa preuve (un petit carton penche ; en
portrait, sous la piece). Les images et les preuves sont dans
`design-demos/ronde.py`.

**La jonction avec le ruban** (meme critique : « une transition plus
creative et fluide entre realisations et competences ») : le ruban garde
une pause d'un ecran a sa fin (`QUEUE`, posee sur la racine en
`--ruban-queue`), pendant laquelle son dernier travail ne bouge plus ; la
ronde remonte de cette pause et d'un ecran, sa vue collee passe au-dessus
de celle du ruban (z 31 sur 30) et, sur un ecran de defilement, **le sol
monte** (`--e`), **les pieces arrivent par la droite** — dans le sens du
ruban —, l'une apres l'autre, prendre leur place sur la ronde, et la
phrase se leve ; l'etiquette « Competences » parait a la fin, quand celle
du ruban est couverte. Tant que la ronde arrive, elle ne prend pas la
main (`pointer-events: none`) : le ruban reste cliquable dessous. Sonde :
`design-demos/verifie-jonction.py W H`.

### La premiere version (06/10/2026, matin)

Deux essais construits et refuses le 05/10/2026, en attente d'une direction
de Spynel (une reference, ou ce qu'il veut y voir) :

- **les quatre portes** (identites, affiches, interfaces, sites ; la porte
  visee s'allume, le mur prend la couleur d'un vrai travail de ce genre, trois
  travaux derivent derriere) — « trop banal » ;
- **les deux mains** (un ecran coupe par une ligne que le defilement deplace ;
  le titre du hero dessine a gauche, ses vraies lignes de code a droite ; les
  outils du CV au bas de chaque main) — « je n'aime pas du tout ».

Les deux restent dans l'historique (`93d82df`, `78ef410`). En attendant, la
page passe du ruban a Curious. en entier.

**La reference est arrivee le 06/10/2026** (les cinq images decrites en 03b) :
le bloc doit faire vivre les mots et les images sur le meme plan. Trois
directions proposees, chacune avec un geste distinct de la fiche — la ronde
(« Together, we can »), les stickers sur le titre (« Design that makes people
look twice »), les cartes en orbite autour de la matiere (Mindly) — et
**la ronde choisie** (recommandee).

**La ronde.** C'est l'idee meme du site, prise au mot : une phrase au centre
— « Tout, de la marque au code. » — et le travail qui circule autour. Huit
vraies pieces du ruban, une par competence, dans l'ordre de la phrase :
identite (Snaki), affiche (the ants), interface (Arbitra), site (Koya),
application (Vintage), film (Vintage 4:5), images generees (In Haircare),
WebGL (le coulis de Curious.). Elles font la ronde sur une ellipse vue un
peu d'en haut : devant, en bas, la plus proche et la plus grande ; derriere,
petite, derriere la phrase. Le defilement la fait tourner d'un tour sur la
hauteur du bloc (1,6 ecran), chaque piece passe devant a son tour, et quand
on ne defile pas elle derive lentement — une ronde ne s'arrete pas tout a
fait. Chaque piece porte sa pastille (la competence, a la couleur de la
piece, penchee) ; la pastille de la piece de devant s'ouvre sur **les outils
que le CV donne a ce domaine** (Illustrator et Photoshop, Photoshop et Canva
Pro, Figma et prototypage, HTML CSS JavaScript, React Tailwind Node.js,
motion design, prompt engineering, JavaScript natif). Un clic sur une piece
ouvre sa fiche (ancre `#fiche-N`, prise par le script des fiches). En
portrait, la phrase monte en haut de l'ecran et la ronde tourne dessous,
plus petite : autour de la phrase, elle ne tenait pas.

Sans script ou en mouvement reduit : la phrase, puis les huit pieces a plat,
pastille et outils lisibles. `js/sections/ronde.js`, `css/sections/04-ronde.css`,
generateur `design-demos/ronde.py`, sonde `design-demos/verifie-ronde.py`.
## 01 — La navigation, sans barre

Une barre est une surface, et une surface repeint le fond. Sur la fin du hero,
ou la couleur occupe tout l'ecran, le bandeau creme coupait la scene en deux :
il a ete supprime, pas ameliore.

Il reste **deux marques posees sur la page**. La signature a gauche, dont le
point n'est pas une lettre mais la matiere en tout petit. A droite, le monde et
l'action. Leur encre suit le sol : sombre sur le creme, claire sur la nuit,
claire sur la couleur — c'est le hero lui-meme qui declare le sol qu'il peint.

**La bascule de theme n'est pas une icone** : c'est la forme dans sa cage, en
miniature, le meme objet que celui du titre. Elle est a gauche le jour, a
droite la nuit, et le deplacement dit le sens du geste avant le clic.

**L'action ne parait pas : elle s'ouvre.** Tant que le bouton du hero est a
l'ecran, elle n'existe pas — jamais deux fois la meme action. Quand il s'en
va, la pastille s'ecarte et le mot sort d'elle, comme la capsule du titre
s'ouvre sous la main. Et la barre ne se derobe plus au defilement : se cacher
etait le prix de la plaque.

## 02 — Hero

Une phrase centree, deux chaines de realisations, un bouton de pause. Rien
d'autre.

**Le trace n'est pas dessine a la main.** Chaque courbe est cherchee a
l'execution : le script mesure les lignes de texte reellement ecrites, le bouton
d'action, la marque, la bascule de theme et la pause, puis essaie des courbes de
plus en plus petites jusqu'a en trouver une qui ne passe sur rien. Une carte ne
recouvre donc jamais un mot, quelle que soit la taille de l'ecran ou la longueur
du texte. Si une chaine ne trouve toujours pas sa place, elle reduit ses cartes,
puis renonce : mieux vaut une seule chaine qu'un texte illisible.

**La chaine est infinie sans couture.** Les cartes occupent des positions
regulierement espacees le long de la courbe ; le vivier en compte plus qu'il n'y
en a a l'ecran, si bien qu'une carte qui sort est reemployee a l'entree sans
jamais laisser de trou.

**Un ecran, rien de plus.** La page ne defile pas : la molette et le doigt
donnent de l'elan aux chaines, qui accelerent puis se calment.

| Geste | Effet |
|---|---|
| ne rien faire | les chaines circulent, lentement |
| approcher le curseur | les cartes enflent au passage de la main et la plus proche donne son nom. **Le flux ne s'arrete jamais** |
| molette ou doigt | les chaines accelerent et s'etirent dans le sens du mouvement, puis se calment ; dans l'autre sens, elles repartent a l'envers |
| survoler la pastille | elle s'ouvre et **souffle toute la phrase** : chaque mot, le chapo et le bouton partent en ligne droite depuis son centre, plus loin s'ils en sont proches, en tournant et en se brouillant. L'image se decale sous le curseur. Tout revient d'un bloc a la sortie |
| survoler la marque | les lettres se penchent l'une apres l'autre et le point enfle ; la largeur ne bouge pas |
| toucher une carte | elle enfle et se nomme pendant 2,8 s |
| survoler le bouton | le remplissage part du curseur, le libelle roule, la fleche s'envole et une autre la remplace, le bouton se penche vers la main |
| cliquer le bouton | il confirme que le courrier s'ouvre, puis revient : un courrier qui part dans une autre application ne se voit pas toujours |
| bouton pause | arrete tout ; le choix est retenu d'une visite a l'autre |

### La forme, et ce qu'elle veut

**Elle a un caractere.** Approchee doucement, elle vient voir : elle se colle a
la paroi du cote du curseur. Approchee brusquement, elle detale a l'oppose.
C'est la seule chose du site qui reagisse a la maniere dont on la traite, et
c'est ce qui donne envie de rester dessus.

La pastille posee dans la phrase n'est pas une image : c'est une **matiere
vivante**, quatre noyaux fondus les uns dans les autres qui rebondissent contre
ses parois. Elle est enfermee, et chaque choc se voit — la pastille est poussee,
se deforme, et chauffe. C'est la seule couleur propre du site, et la seule chose
qui change vraiment d'un monde a l'autre : **terre cuite le jour, lumiere froide
la nuit**.

**Ce qui n'arrive jamais :** aucune carte ne recouvre un mot, le flux ne se
fige pas sous la main, rien ne bouge en mouvement reduit, et sans JavaScript la
page est une phrase et une action.

**Les tailles du centre ont ete reduites deux fois** a sa demande, puis le
titre seul remonte d'un cran : titre a 75 px sur un ecran de 1 500 px
(`--step-hero`), phrase a 14,4 px, bouton de 188 x 41.

## 07 — Ecrire (10/10/2026, le mot lisible)

**Le mot, apres la critique du 10/10/2026** (« Ecrire » illisible en clair :
creme sur la pastille, 1,35 des que la matiere n'est pas sous le mot, et
elle derivait dans toute la cage) :

- **la matiere a un lit** : `creeMatiere` prend une option `ancre` (0,2 :
  un ressort ramene sa masse au centre de la pastille, et sa derive est
  bornee a un cinquieme de la cage de chaque cote ; au bord, elle cogne
  et repart). Elle vit toujours — elle vient voir une main lente, fuit
  une main brusque — mais elle revient. Sans l'option, rien ne change : la
  signature du ruban garde sa matiere libre ;
- **le mot est en encre, evide dans la matiere** : aucune couleur plate ne
  tient 4,5 sur les deux bouts du degrade de la matiere (le jour, creme
  sur l'orange clair 2,0 ; la nuit, encre claire sur le violet clair
  2,3 ; `mix-blend-mode: difference` donne du bleu sur l'orange a 3,1).
  Le mot passe donc devant, et la matiere le contourne : un masque du
  dessin porte le meme mot, dilate puis arrondi par un flou seuille
  (0,08 em, jamais moins de 5,5 px), et chaque lettre est de l'encre sur
  le sol de la pastille ou que la matiere aille. Le creux et le mot
  paraissent ensemble, en fondu, quand la pastille se referme ; cage
  ouverte, la matiere est entiere ;
- **le mot visible est un texte du SVG**, a cote de son creux : un texte
  HTML se peignait un ou deux pixels plus bas que le texte du masque
  (deux moteurs, deux arrondis), et la marge n'avait plus de jeu a 390.
  Le `span` du mot reste, cache, comme nom du lien.

Mesure (sonde A/B : capture avec le mot, puis sans, matiere gelee ; fond
immediat = anneau de 1 a 4 px autour des lettres) : a six instants, dont
apres une main brusque, le contraste minimal est de 12,0 le jour et 15,5
la nuit a 1440, 12,0 et 14,6 a 390 ; a plat (mouvement reduit) 12,7 et
15,5. Avant : 1,37 le jour a chaque instant, 3,2 a 3,8 la nuit.

## Regles actees

- Aucun push, aucun deploiement sans demande explicite.
- Aucune decoration sans fonction.
- **Aucun decor fictif.** Un ciel, des collines, des oiseaux, des etoiles :
  essayes le 18/09/2026, rejetes comme trop charges. Le fond de ce site est
  du papier ou de l'encre, et la seule chose qui s'y passe est le travail.
- Defilement natif, jamais detourne.
- Les visuels de projet ne sont jamais recadres de force.

## Verifie

Papier et encre ; 320, 360, 375, 390, 768, 1024, 1366, 1440, 1920, 2560 ;
hauteurs courtes de telephone (553, 664) et de portable (610, 657) ; tactile ;
clavier ; mouvement reduit ; sans JavaScript. Aucune erreur console, aucun
debordement lateral, aucune carte sur un mot. Build de production reussi.
