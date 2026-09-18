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
| — | Chargement | **fait** — aucune cage ne lui va |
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

## Le chargement — aucune cage ne lui va

Il ne compte pas, il raconte. Un contour pointille se trace autour de la
matiere : **un carre**. Elle y est aspiree, elle le remplit, elle force — et
elle gicle par un cote. Le carre s'effondre. **Un triangle** se trace : elle se
tasse dans le bas, essaie de grimper vers la pointe, glisse et s'echappe par
l'angle. **Une fente** : elle s'y etire en colonne et jaillit par le haut.
Chaque essai est plus court que le precedent.

**Jamais de cercle.** C'est la reponse, et c'est au visiteur de la trouver —
trente secondes plus tard, c'est exactement ce qu'il dessinera. Le chargement
pose le probleme ; l'ouverture le resout. La capsule, elle, n'apparait qu'a la
toute fin : elle est ce que le visiteur a fabrique.

Cote technique : en ligne dans la page, un SVG de 120 unites, un filtre de
fusion et deux animations CSS — rien a telecharger, rien a executer. Il
s'efface quand les polices sont pretes, jamais avant **1,2 s** (le temps de
voir deux cages echouer) et jamais au-dela de deux secondes et demie. Sans
JavaScript, il se leve seul au bout de trois secondes et demie : rien ne doit
pouvoir enfermer la page. En mouvement reduit, il n'y a plus de poursuite :
la matiere est posee la, et c'est tout.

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

## 03 — Le travail

Le hero fait passer les realisations : petites, en mouvement, dans les coins.
Ici c'est l'inverse, et c'est tout le propos : elles **s'arretent**, elles sont
**grandes**, et la page ne bouge plus. On a vu passer, maintenant on regarde.

**Un visuel n'est jamais rogne.** Une affiche coupee n'est plus une affiche :
les images gardent leur forme, bornees seulement en hauteur pour qu'une
verticale ne prenne pas trois ecrans. C'est leur variete de formats — portrait,
carre, seize-neuvieme — qui donne son rythme a la page, pas une grille.

Chaque entree se range **contre la marge**, une fois a gauche une fois a
droite, et l'air se retrouve au centre, entre le visuel et le texte. Les
colonnes s'echangent avec elle : le texte garde toujours la meme largeur, sinon
les titres ne casseraient pas au meme endroit d'une entree a l'autre.

Le numero est **la seule couleur de l'interface**, et c'est la matiere du hero.
La nuit la renverse : le fonce disparaitrait sur le noir, c'est donc la teinte
claire qui porte.

**Tout est dans le HTML.** Six entrees ecrites en clair, avec leurs `srcset` et
leurs dimensions : c'est du contenu, pas un effet. Sans JavaScript la section
est entiere et lisible — les entrees au defilement ne font que retarder ce qui
est deja la.

La selection dit la variete plutot que le volume : identite, campagne, affiche,
produit numerique, branding. Et la fin ne fait pas semblant — quatorze autres
attendent leur tour, et la seule action reste la meme : ecrire.
