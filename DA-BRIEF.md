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

| # | Bloc | Etat |
|---|---|---|
| — | Chargement | **fait** — la matiere libre, en attendant les polices |
| 00 | Ouverture | **fait** — le visiteur entoure l'idee |
| 01 | Navigation | **fait** — sans barre : deux marques dont l'encre suit le sol |
| 02 | Hero | **fait** |
| 03 | Le travail | **fait** — six realisations, arretees et entieres |
| 04 et suivants | a construire | un par un |

La cinematique de lancement a ete retiree : elle compilait le mur de tuiles qui
n'existe plus. Elle reste dans l'historique au commit `2f3421d`.

## 00 — L'ouverture

Le recit commence par un geste : **le visiteur entoure l'idee pour lui donner
une forme**. Ce qu'il dessine devient la pastille du titre — et c'est de cette
pastille que la matiere s'echappera, tout en bas du hero. La boucle est
fermee : il enferme au debut ce qui se libere a la fin.

1. Une matiere derive sur un fond nu et **fuit la main**. « Une idee, ca ne
   tient pas en place. »
2. « **Entourez-la.** » — et, si l'on hesite, un cercle pointille se dessine
   tout seul autour d'elle, et repasse tant qu'on ne bouge pas. L'indication
   nomme le geste que la personne peut faire : le doigt sur telephone, la
   souris ailleurs.
3. Le trace se regularise, devient une capsule, et **va se poser exactement sur
   la pastille du titre**. La phrase se pose autour.

**Le geste est volontairement tolerant** : trois cents degres parcourus autour
de la matiere suffisent. Rien a viser, rien a refermer. Et elle **cesse de
fuir, puis se fige, des qu'on commence a dessiner** — sinon on lui courrait
apres, et le centre du geste ne serait plus le sien. Un tour inacheve s'efface
sans rien casser : on recommence.

**Le geste se voit.** Pendant qu'on tourne, le cercle pointille devient un rail
et **se remplit de la couleur de la matiere** : c'est la seule reponse dont on
a besoin pour savoir qu'on a compris. Un simple clic, lui, ne compte pour rien
— trop pres du centre, le moindre frisson balaierait un demi-tour, et il faut
avoir parcouru du chemin pour que le tour soit un tour.

**La reprise est continue.** La pastille du titre est deja a sa place : le
visiteur vient de l'y mettre. Elle ne rejoue donc pas son entree, ce sont les
mots qui viennent a elle — sans quoi l'on croirait a un rechargement.

Elle ne se joue **qu'une fois par visite**, jamais en mouvement reduit, et se
passe par le bouton, par Echap, ou toute seule au bout de vingt-deux secondes.
Sans JavaScript, elle n'existe pas : la page commence au hero.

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

## L'evasion, image par image

Jusqu'ici, on ne voyait pas la matiere sortir : un eclair cachait
l'evenement, et il restait un tremblement, une lumiere, puis la couleur.
C'etait raconte, jamais montre.

Maintenant la sortie est **dessinee, image par image**. Soixante-douze
silhouettes calculees hors ligne par `design-demos/forge-evasion.py` : la
matiere y est un champ de metaballes, on place ses noyaux selon une
choregraphie ecrite, on extrait le contour, on l'exporte en trace SVG.
A l'execution il n'y a plus qu'a changer le trace selon l'avancee du
defilement — donc **rembobinable**, net a toutes les tailles, et
**21 ko compresses**.

La sequence, en cinq temps :

| | |
|---|---|
| elle se tasse | anticipation : elle se ramasse a volume constant et pousse contre la paroi |
| la fissure | un doigt de matiere passe, fin, pendant que le corps reste plein |
| le jet | elle se vide par la fente, des gouttes se detachent et maigrissent |
| l'expansion | la tete enfle et prend tout l'ecran |
| le plein | tout se rejoint ; le bord vit encore |

Ce sont les principes de l'animation — anticipation, ecrasement,
etirement, decalage, trainee — appliques pour de vrai, pas un fondu
entre deux etats.

### Ce qui fait qu'on y croit

**Le col.** Entre le corps et la tete qui s'echappe, un filament s'etire
et s'amincit — plus vite au milieu, c'est la qu'il casse — puis se pince.
Sans lui, une goutte qui part n'est qu'une bille qui glisse. Et quand il
casse il ne disparait pas : il se retracte en deux satellites restes en
arriere.

**L'etirement dans le sens du mouvement.** Chaque noyau porte sa
vitesse — calculee par difference finie sur l'image precedente, elle ne
peut donc pas contredire le deplacement — et devient une ellipse
d'autant plus longue qu'il va vite. C'est le flou de mouvement, mais
dans la forme elle-meme. La reponse est courbe : presque rien en dessous
de cent unites par seconde, beaucoup au-dela. Lineaire, elle etirait
deja le corps pendant qu'il se tasse.

**Elle gicle, elle ne gonfle pas.** Une nappe de trente-quatre gouttes
lancees dans un cone, chacune a son heure, chacune freinee par l'air —
la distance suit `v·tau·(1 - e^-T/tau)`. Elles ralentissent donc toutes
seules, et c'est ce ralentissement qu'on lit comme du reel. Derriere
elles, la matiere continue de sortir en nappe, et le front de la nappe
se fend en langues inegales : un liquide qui s'etale ne s'arrete jamais
sur une ligne nette.

**Une epaisseur.** Le meme champ est extrait une seconde fois a un
niveau plus haut : c'est le coeur, la ou la matiere est epaisse. Pose
par-dessus en plus clair et decale vers la lumiere, il donne le volume.
Le bord, lui, est plus dense que le dedans — c'est le menisque, et c'est
lui qui fait qu'une masse a une surface. Une silhouette plate remplie
d'un degrade fixe ne ressemble a rien.

Poids total : **35 ko compresses** pour soixante-douze silhouettes et
quarante coeurs.

**Le calque est cale sur la cage** : sa taille se deduit de la largeur
reelle de la pastille, pour que la premiere image vaille exactement la
capsule du titre et que la matiere sorte de sa cage, pas d'a cote. La
cage s'efface au moment ou la matiere commence a forcer, et l'eclair ne
cache plus rien : il ponctue l'instant ou ca cede.

Le fond plein ne prend le relais qu'une fois la sequence au plein — les
deux ont le meme degrade, on ne voit pas le relais.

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

**La section est une scene.** Elle dure une hauteur d'ecran de plus que ce
qu'elle montre. En defilant, la phrase s'eloigne et s'efface, les deux courbes
se deforment : des deux coins vers deux bandes qui traversent l'ecran, et le
travail occupe la place laissee par la phrase. Le defilement reste natif : la
scene ne fait que suivre la position de la page.

| Geste | Effet |
|---|---|
| ne rien faire | les chaines circulent, lentement |
| approcher le curseur | les cartes enflent au passage de la main et la plus proche donne son nom. **Le flux ne s'arrete jamais.** Ce survol n'existe que dans le hero au repos : des que la scene se met en marche, les cartes cessent de repondre — la fin est un tableau, pas un terrain de jeu |
| defiler | la scene avance, les chaines accelerent jusqu'a trois fois et s'etirent dans le sens du mouvement |
| remonter | elles repartent a l'envers |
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

Le defilement du hero raconte son evasion, et rien d'autre :

| Avancee | Ce qui se passe |
|---|---|
| 0 % | elle circule et cogne doucement : on sent qu'elle est tenue. Une invitation dit qui la libere |
| 0 → 48 % | la phrase s'eloigne, la lutte s'intensifie, la paroi chauffe et s'eclaire |
| 52 % | **la paroi cede.** On ne montre pas l'explosion : la scene tremble de plus en plus fort, un eclat de lumiere emporte le detail, et la couleur est partout ensuite. Le souvenir qu'on en garde est plus net que ce qu'on aurait pu dessiner |
| 52 → 66 % | sa couleur prend tout le fond, derriere les realisations |

Au bout, les deux chaines sont devenues **deux arcs en perspective** : les
cartes se tournent selon leur place sur la courbe, comme un cylindre vu de
l'interieur.

La scene dure **pres de trois hauteurs d'ecran** : chaque temps du recit doit
pouvoir se regarder, pas se subir.

Au bout, les deux chaines sont devenues **deux arcs en perspective**, inclines,
avec de l'air entre les cartes — elles s'ecartent a mesure que la courbe se
deploie, sinon elles se chevaucheraient une fois tournees. Au creux des deux
arcs, une derniere phrase : « Et voila ce que ca donne. »

Tout se joue **au defilement**, pas sur une minuterie : on peut remonter, et la
matiere rentre dans sa cage. L'orange n'est pas l'etat final du site : la suite
du recit ramenera le papier ou l'encre.

**Ce qui n'arrive jamais :** le defilement n'est pas detourne, aucune carte ne
recouvre un mot, le flux ne se fige pas sous la main, rien ne bouge en mouvement
reduit — la scene n'existe alors pas et la section tient en un ecran — et sans
JavaScript la page est une phrase et une action.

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
debordement lateral, aucune carte sur un mot, 120 images par seconde sans image
longue, y compris a la fin de la scene avec vingt-cinq cartes a l'ecran. Build
de production reussi.

## 03 — Le travail : elle traverse

Le hero finit par une evasion : la matiere sort de sa cage et occupe l'ecran.
**Elle ne disparait pas pour autant.** Ici, elle descend la page le long d'un
fil, s'arrete a chaque realisation, entre dedans — et c'est par elle que le
visuel se revele. Derriere elle le fil est en couleur, devant il n'est qu'un
trait : on voit ou l'on en est sans qu'aucun compteur ne le dise. Au bout du
voyage elle se pose dans le bouton, et l'action c'est elle.

Le rythme est porte par son corps : **mince et etiree entre deux projets**,
elle se faufile ; **ronde et pleine dans le cadre**, elle s'installe. Ses
rayons vont de 12 a 20 pixels, on le lit sans y penser. Elle sent aussi la
main : quand le curseur passe pres, elle se penche vers lui — le meme
caractere que dans le hero, mais curieuse au lieu d'inquiete.

Le fil est **trace a l'execution** : il passe par le centre de chaque visuel,
donc par leur place reelle. Il disparait sous les images et ressort entre
elles. Sur une colonne, ou tous les centres sont alignes, un point s'intercale
entre chaque paire, ecarte d'un cote puis de l'autre : elle serpente au lieu
de tomber.

**Le defilement n'est jamais detourne.** Elle est toujours a hauteur d'oeil,
c'est la page qui passe sous elle — sauf sur le dernier demi-ecran, ou le
regard ne peut plus descendre : elle prend alors de l'avance pour atteindre le
bouton. Et **une realisation ouverte le reste** : on peut remonter pour relire.

### Ce qu'on peut faire, et ce qu'on y gagne

**Le plan a une epaisseur.** Chaque visuel s'incline selon sa place a l'ecran :
il se presente en montant, nous fait face au milieu, se couche en sortant.
Cinq degres et demi, une perspective de 1500 — c'est tout, et la page cesse
d'etre un mur de rectangles. L'inclinaison est reecrite a chaque image ; le
survol, lui, vit sur l'image elle-meme. Deux proprietaires sur la meme
transformation se disputeraient la valeur.

**Elle touche, et le visuel repond.** A l'instant ou elle entre dans le cadre,
l'image s'arrondit jusqu'a la capsule, se tasse, et reprend sa forme. La forme
du site la traverse une seconde. Ce n'est pas une apparition de loin : c'est un
contact.

**Un second tirage dort sous le premier.** On se penche, il se retire de
dessous, vers le bas, dans l'air qui separe deux projets — le geste d'ecarter
deux epreuves sur une table. C'est du vrai travail en plus, pas un effet : la
deuxieme planche de chaque projet. Elle sort vers le bas parce que la place
laterale depend du format de l'image, la place verticale non — de cote, elle
finissait sur le texte des que le visuel etait large.

**Et les quatorze autres existent.** Ecrire « il y en a d'autres » ne prouve
rien. Elles sont egrenees sur le fil, en petit, et paraissent une a une quand
elle passe devant. La bande se dimensionne toute seule : il faut au fil assez
de longueur pour les tenir sans qu'elles se touchent, et deux jambes
horizontales fournissent l'essentiel. Un intervalle regulier ne suffit pas —
dans les virages, le fil revient sur lui-meme et deux voisines se retrouvent
cote a cote. On les ecarte donc ensuite, exactement comme on tient les noyaux
de la matiere.

### Ce qui ne bouge pas

**Un visuel n'est jamais rogne.** Une affiche coupee n'est plus une affiche :
les images gardent leur forme, bornees seulement en hauteur. C'est la variete
de leurs formats — portrait, carre, seize-neuvieme — qui donne son rythme a la
page, pas une grille. Chaque entree se range contre la marge, une fois a
gauche une fois a droite, et l'air tombe au centre.

Le numero est la seule couleur de l'interface, et c'est la matiere du hero. La
nuit renverse la teinte : le fonce disparaitrait sur le noir.

### Ce qui garantit que le travail se voit

Tout est ecrit dans le HTML, avec `srcset` et dimensions. **Le contenu est
visible par defaut** : c'est le script qui *demande* la mise en scene, en
posant `est-scenarisee` sur la section. Si quoi que ce soit echoue en route,
les six realisations restent la — on n'a pas le droit de cacher du contenu
derriere une animation. Sans script et en mouvement reduit, le fil n'existe
pas et tout est deja ouvert.

Cote cout : le dessin est **fixe et de la taille d'un ecran**, c'est sa fenetre
qui suit le defilement. Un SVG haut de six ecrans se repeindrait en entier a
chaque image ; ici la surface a peindre ne depend plus de la longueur de la
section. Le masque d'ouverture est retire des qu'il est entier, et le fil n'est
reecrit que s'il a bouge.

La selection dit la variete plutot que le volume : identite, campagne, affiche,
produit numerique, branding. Et la fin ne fait pas semblant — quatorze autres
attendent leur tour.
