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

La page est une **boucle ouverte, refermee seulement a la fin** : le visiteur
entoure une idee, elle s'echappe, et a partir de la elle est en liberte dans la
page. Chaque bloc est un endroit qu'elle traverse. Elle ne se repose qu'au
contact. Une boucle ouverte occupe l'attention bien plus qu'une boucle fermee,
et c'est ce qui fait descendre.

| # | Bloc | Ce qu'il fait au visiteur | Sa mecanique propre | Etat |
|---|---|---|---|---|
| — | Chargement | occupe l'attente | la matiere libre | **fait** |
| 00 | Ouverture | il agit avant de lire | il trace le cercle | **fait** |
| 01 | Navigation | ne gene jamais | deux marques, l'encre suit le sol | **fait** |
| 02 | Hero + evasion | **premier pic** | la scene au defilement | **fait** |
| 03 | Le souffle | relachement, trois gestes | un point de nettete | **fait** |
| 04 | La planche | exploration, recompense variable | la matiere est sa loupe | **fait** |
| 05 | Un projet en entier | **second pic** : la preuve | le projet se reconstruit | **fait** |
| 06 | Toi | le seul moment humain | le portrait | **fait** |
| 07 | Ecrire | **la fin, donc le souvenir** | elle se pose, l'action c'est elle | **fait** |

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

## 03 — Le souffle

Il vient juste apres le pic du hero, et son role est de **relacher**. Une seule
idee a la fois, en grand, lisible en deux secondes : celle qu'on regarde est
nette, les autres reculent dans le flou. C'est un point de nettete, comme au
cinema — et le flou fait plus que l'opacite, parce que l'oeil ne peut pas lire
une ligne floue et va donc a la seule qui se lit.

Trois gestes, dans l'ordre ou on les vend :

> Une marque qu'on reconnait. — Une image qu'on retient. — Une interface qu'on
> oublie.

Le detail de chacun n'existe que pour la ligne au foyer : sinon on lit six
choses au lieu d'une.

**Rien n'est capture.** C'est la place des lignes a l'ecran qui decide ; on
peut remonter, redescendre, s'arreter n'importe ou. La chute de nettete se
mesure sur l'ecart reel entre deux lignes, jamais sur la hauteur de l'ecran :
avec une bande fixe, deux lignes se partageaient le foyer sur un petit ecran.

La matiere, libre depuis l'evasion, **marque la ligne au foyer** et s'etire en
chemin — le meme corps et la meme physique que la sortie. C'est le fil de la
page : on sait ou l'on en est sans qu'aucun compteur ne le dise.

Sans script et en mouvement reduit, les trois lignes sont nettes ensemble et la
matiere ne se promene pas.

## 04 — La planche

Tout le travail d'un coup — vingt projets — en petit et **eteint**, comme une
planche contact sur une table lumineuse. La matiere est une loupe : ce qu'elle
survole reprend ses couleurs, grandit et se nomme. On ne sait pas ce qu'on va
trouver dessous : c'est la recompense variable qui fait chercher.

Deux couches identiques, alignees au pixel pres : dessous la planche eteinte,
dessus la meme en couleur et grossie 1,75 fois, qu'on ne voit qu'a travers un
disque qui suit la matiere. Aucune image n'est chargee deux fois. Le bord de la
lentille est la matiere : son degrade, une forme qui respire, un etirement dans
le sens du mouvement.

Elle suit la main. Sans main — au doigt, ou quand la souris part — elle se
promene seule, lentement, pour que la table vive toujours. Au doigt, un toucher
la pose et un second ouvre le projet. **Le clavier a droit a la meme chose** :
la loupe suit le focus. Un clic ouvre la visionneuse — le visuel en grand,
entier, avec sa fiche, et les fleches pour passer au suivant.

Rangees justifiees, **sans rognage** : chaque case prend la proportion de son
image. Pour chaque projet, on prend son visuel le mieux proportionne ; trois
n'ont que des formats extremes, leur case est bornee et l'image s'y pose
entiere. Le premier et le dernier sont les plus forts — ce sont ceux qu'on
retient. Chaque vignette est un vrai lien vers son image : sans script, tout
s'ouvre quand meme.

## 05 — Un projet en entier

Le second sommet : la preuve. Snaki se reconstruit en quatre temps que le
defilement deroule et rembobine — **le brief** ; **la matiere premiere**, la
matiere se divisant en six couleurs relevees dans les visuels finis (`#FA701A`,
`#612F0B`, `#33823A`, `#AC5F21`, `#E78836`, `#DBC59B`) ; **les pieces**, qui
arrivent une a une et se deploient ; **ce qui reste**, le visuel principal pose
sur elles, la palette en bande dessous.

Rien n'est invente. Le texte vient de la fiche du projet ; les chiffres qu'elle
contient (« 24 couleurs testees », « 100 % de satisfaction ») ne sont pas
verifiables et ne sont pas affiches.

L'etat final est ecrit dans la feuille de styles, et **c'est le script qui
demande la scene** : sans lui, ou en mouvement reduit, le projet se lit d'un
bloc, compose.

## 06 — Toi

Le seul moment humain, donc celui qu'on retient. La capsule du titre revient,
couchee et petite — la cage du hero — et se dresse en s'ouvrant pendant que la
section monte : **la cage devient une fenetre sur un visage**. Le visage, lui,
reste droit pendant que le cadre pivote.

Au survol ou au toucher, la photo laisse place au premier portrait, en pixels,
par une coupe en quatorze paliers : « Mes premiers portraits, en pixels, sur un
vieux telephone Android. » L'invitation dit le geste qu'on peut vraiment faire
— survoler ou toucher.

Tout le texte vient du CV : Epitech, l'autodidaxie depuis 2020, Vintage,
Tekbot, MindTech, Cotonou et le travail a distance.

## 07 — Ecrire

La fin, donc le souvenir. La premiere phrase du site disait qu'une idee ne
tient pas en place ; la derniere propose de lui donner une forme. **Le bouton
est une capsule habitee par la matiere**, qui se penche vers la main et
s'etale jusqu'aux bords quand on la touche : on a enferme une idee au debut, on
en confie une a la fin.

Dessous : l'adresse, WhatsApp et le CV — les vraies coordonnees, relevees dans
le CV — et l'heure qu'il est a Cotonou, a la minute. On ecrit a quelqu'un,
quelque part.
