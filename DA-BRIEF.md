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
| 03 | Le ruban | l'ampleur du travail, d'un coup | on plonge dans la pastille ; le travail file sur un ruban courbe, sous l'eau | **fait** |
| 04 | La planche | exploration, recompense variable | la matiere est sa loupe | **retire** — a refaire |
| 05 | Un projet en entier | **second pic** : la preuve | le projet se reconstruit | **retire** — a refaire |
| 06 | Toi | le seul moment humain | le portrait | **retire** — a refaire |
| 07 | Ecrire | **la fin, donc le souvenir** | elle se pose, l'action c'est elle | **retire** — a refaire |

Les blocs 03 a 07 ont ete construits puis **retires** a la demande de Spynel :
la page ne garde que le chargement, l'ouverture, la barre et le hero. Ils
restent lisibles dans l'historique (commits `0fdd17e` et `0debdf2`). La
colonne et ses principes restent la base de ce qui sera refait.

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
d'ecran, le temps d'etre avale. Trois temps, tous lies au defilement :

1. la matiere **remplit sa cage** — le remplissage part du coeur de la matiere,
   la ou elle est a cet instant, avec un bord flou : elle se repand ;
2. **la camera plonge vers la pastille** : le hero grandit autour d'elle
   jusqu'a 4,2 fois, les mots s'ecartent en passant, rien n'est mange ; la
   matiere s'eclaircit et la pastille devient une fenetre sur le ruban ;
3. **la capsule prend de l'avance** et couvre l'ecran pendant que le hero
   s'efface. Sa paroi se voit un instant de l'interieur, un lisere chaud.

**Le monde.** La recette du modele donne par Spynel : un sol clair, de grandes
taches franches, un lavis neutre au centre pour garder la lecture, et du grain
**sur le mur seulement** : pose sur les images, il les mouchetait et
salissait le travail. Il est discret — on le voit de pres, il ne se remarque
pas au premier coup d'oeil (34 % le jour, 26 % la nuit) ; c'est le reglage
choisi par Spynel.

Les taches ne sont pas posees au hasard : **trois lumieres suivent les travaux
visibles** et prennent la teinte la plus coloree de chacun, eclaircie vers la
lumiere du lieu ; une quatrieme derive seule, a la couleur du travail qu'on
regarde. Elles respirent, en opacite et d'un souffle d'echelle. Les teintes
sont extraites une fois pour toutes (`design-demos/palette-cartes.py`,
attribut `data-teintes`).

Le grain ne se fond pas avec ce qu'il y a dessous : c'est une texture a trous
(mouchetures claires et sombres, reste transparent). Une fusion
(`mix-blend-mode`) au-dessus d'une scene qui bouge oblige le navigateur a
recomposer l'ecran entier a chaque image — mesure a l'appui : cent neuf images
perdues sur trois cents, contre une sans elle.

Trois choses ont ete essayees ici et retirees le 23/09/2026, parce qu'elles
rendaient la section poussive ou parce qu'elles nuisaient a la lecture : **une
nappe d'eau calculee** (sillage de la souris, courant au defilement,
caustiques), **un fond entier qui prenait la couleur du visuel du centre**, et
**un halo pose dans chaque carte** (la carte change de taille en permanence,
son degrade etait donc redessine a chaque image).

**Le ruban se plie.** Le travail est pose a plat devant nous, et de chaque
cote il **se replie sur une arete verticale** et s'enfonce — la face d'un cube,
vue de face. L'arete n'est pas vive : elle s'arrondit sur une longueur donnee,
comme un pli de papier epais. C'est la forme demandee par Spynel d'apres le
composant `bend` de Canvas UI, mais a l'horizontal (le composant, lui, plie en
haut et en bas, tourne en WebGL sur une capture du DOM par une API Chrome
experimentale : ni installable ici, ni portable — la forme, elle, se refait
dans notre moteur 3D en CSS).

    ╲                                     ╱
     ╲___________________________________╱      vu de dessus
      |           la face                |
                     ▓  ← la camera

Seize travaux reels, **tous a la meme hauteur**, chacun a son format — rien
n'est rogne — et leur centre sur la meme ligne : le haut et le bas du ruban
dessinent deux courbes continues. Un decalage vertical calcule par carte les
cassait en escalier, il a ete retire.

Chaque carte est un panneau plat dont **les deux bords touchent la courbe** —
centree dessus, une carte large enfoncait ses bords derriere et ouvrait un
trou entre elle et sa voisine : c'est ce qui rendait les ecarts inegaux.

**La face se penche vers la main** de deux degres, et cette inclinaison entre
dans le calcul de chaque carte : une scene en `preserve-3d` qu'on incline
oblige le navigateur a reprojeter tout le sous-arbre a chaque image.

Le defilement fait glisser le ruban vers la gauche, en continu depuis le haut
de la page ; on le suit avec 75 ms de retard. Tout se rejoue a l'envers.

**Aucun effet au survol** : il a ete essaye (la carte avancait, un reflet la
balayait) et retire — « ça se marie tres mal avec l'ux de la session ».

**Ce qu'on regarde est nomme en bas a gauche** : le compteur, le nom du
travail en tres grand — il roule lettre a lettre quand la carte change — et sa
nature. Les legendes des cartes s'effacent dans la scene : l'information vit
en bas. En haut a gauche, « Realisations », la phrase et les annees.

**La matiere porte le menu, et elle se divise.** Plus de barre des qu'on est
dedans. Au clic sur la capsule, la matiere en sort en gouttes qui montent le
long du bord, chacune posant une option ; on referme et elles redescendent.
Rien ne couvre l'ecran. Deux autres menus ont ete essayes et refuses : la
capsule qui s'allonge de cote (« trop nul »), puis la matiere qui avale tout
l'ecran (« ça prend trop de place, je n'aime pas l'effet de back »).

La capsule se comporte comme celle du titre (`js/lib/matiere.js`) : elle
derive, cogne ses parois, vient voir une main lente et fuit une main brusque.
Loin de la main, elle est remuee trois fois moins souvent — son filtre de
fusion est ce qu'il y a de plus cher a redessiner. Le menu ouvert, le nom du
travail s'efface : ils occupent la meme place.

En portrait, le texte du bas prend toute la largeur : le ruban mesure la bande
libre et s'y loge, legendes comprises, au plus fort de son grossissement. Sur
un telephone court, la phrase de description est retiree de l'ecran (les
lecteurs d'ecran la gardent).

Sans script ou en mouvement reduit : une planche sombre, les memes cartes a
plat, a leur format, avec leurs legendes, et la barre reste. Sonde :
`python3 design-demos/verifie-ruban.py [sortie] [largeur hauteur] [schema]` —
elle teste ce qui est vraiment peint sous chaque ligne de texte, pas les
boites.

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
