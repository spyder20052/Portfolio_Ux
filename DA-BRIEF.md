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
| 02 | Le ciel | **fait** — le fond de la scene |
| 01 | Navigation | marque, theme, action ; l'action ne parait qu'une fois le hero passe |
| 02 | Hero | **fait** |
| 03 et suivants | a construire | un par un |

La cinematique de lancement a ete retiree : elle compilait le mur de tuiles qui
n'existe plus. Elle reste dans l'historique au commit `2f3421d`.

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
| approcher le curseur | les cartes enflent au passage de la main, la plus proche donne son nom, la pastille du titre la reprend. **Le flux ne s'arrete jamais** |
| defiler | la scene avance, les chaines accelerent jusqu'a trois fois et s'etirent dans le sens du mouvement |
| remonter | elles repartent a l'envers |
| survoler la pastille | elle s'ouvre et **souffle toute la phrase** : chaque mot, le chapo et le bouton partent en ligne droite depuis son centre, plus loin s'ils en sont proches, en tournant et en se brouillant. L'image se decale sous le curseur. Tout revient d'un bloc a la sortie |
| survoler la marque | les lettres se penchent l'une apres l'autre et le point enfle ; la largeur ne bouge pas |
| toucher une carte | elle enfle et se nomme pendant 2,8 s |
| survoler le bouton | le remplissage part du curseur, le libelle roule, la fleche s'envole et une autre la remplace, le bouton se penche vers la main |
| cliquer le bouton | il confirme que le courrier s'ouvre, puis revient : un courrier qui part dans une autre application ne se voit pas toujours |
| bouton pause | arrete tout ; le choix est retenu d'une visite a l'autre |

La pastille posee dans la phrase montre en permanence une **boucle animee** :
une matiere chaude qui se rassemble et se defait, sans fin. « Je donne une forme
aux idees » — la forme se fait dans le mot. Le fichier est original et genere
pour ce site (`assets/hero/forme.webp`, 210 ko, fond transparent, donc valable
sur papier comme sur encre) ; rien n'est emprunte a personne. Survoler une
realisation la couvre le temps du regard, puis la boucle revient. La pause et le
mouvement reduit la remplacent par son image fixe.

**Ce qui n'arrive jamais :** le defilement n'est pas detourne, aucune carte ne
recouvre un mot, le flux ne se fige pas sous la main, rien ne bouge en mouvement
reduit — la scene n'existe alors pas et la section tient en un ecran — et sans
JavaScript la page est une phrase et une action.

## 02 — Le decor

Le travail flotte au-dessus d'un paysage : un ciel, trois plans de collines,
une source de lumiere. Deux univers, deux regles, et un passage de l'un a
l'autre qui se regarde.

| | **Jour** | **Nuit** |
|---|---|---|
| Lumiere | le soleil, haut a droite, diffus | la lune, un disque net avec halo |
| Collines | palissent avec la distance (perspective de l'air) | s'assombrissent et s'aplatissent |
| Ciel | des nuages traversent | champ d'etoiles, quelques-unes respirent |
| Vie | une volee passe, et **il arrive qu'un oiseau se pose sur la crete** | des filantes, et **une fenetre allumee** sur la crete |
| Le clin d'oeil | l'oiseau pose repart des que la main approche | **sous le curseur, les etoiles se relient** |
| Ce qui brille | rien | la lune, les filantes, la forme du titre |

**Basculer le theme est un moment, pas un reglage.** Le ciel change vite — le
texte ne doit jamais se retrouver clair sur un fond encore clair — puis le
soleil descend derriere les collines et la lune se leve derriere lui. C'est la
seule chose du site ou un reglage devient une scene.

| Geste | Effet |
|---|---|
| approcher la main d'un oiseau | il s'ecarte, d'autant plus vite qu'elle est proche, et la volee suit |
| cliquer dans le vide, de jour | la volee se disperse |
| cliquer dans le vide, de nuit | une etoile filante part du point clique |
| bouger le curseur, de nuit | les etoiles proches se relient au curseur |
| defiler | le decor recule et les collines descendent : deux plans |
| bouton pause | arrete le decor avec le reste |

Les matieres sont **originales** et generees pour ce site : trois nuages, une
tuile d'etoiles repetable sans couture (`assets/hero/ciel-*.webp`, 77 ko).
Les collines ne sont pas un dessin fige : chaque crete est une somme de sinus,
donc on sait ou elle passe pour chaque abscisse — c'est ce qui permet d'y poser
un oiseau et une fenetre.

**Ce qui n'arrive jamais :** le decor ne prend pas le pointeur, il ne touche pas
au contraste du texte, il ne bouge pas en mouvement reduit, et sans JavaScript
il n'existe pas.

Deux lecons, mesurees. Le fond de chaque monde tient dans **un calque opaque** :
en couches transparentes separees, il coutait trente images par seconde au
defilement. Et un `<svg>` absolu **sans largeur** garde sa taille intrinseque de
300 x 150 et rogne tout le reste.

## Regles actees

- Aucun push, aucun deploiement sans demande explicite.
- Aucune decoration sans fonction.
- Defilement natif, jamais detourne.
- Les visuels de projet ne sont jamais recadres de force.

## Verifie

Papier et encre ; 320, 360, 375, 390, 768, 1024, 1366, 1440, 1920, 2560 ;
hauteurs courtes de telephone (553, 664) et de portable (610, 657) ; tactile ;
clavier ; mouvement reduit ; sans JavaScript. Aucune erreur console, aucun
debordement lateral, aucune carte sur un mot, 120 images par seconde sans image
longue, y compris a la fin de la scene avec vingt-cinq cartes a l'ecran et le
ciel en marche. Build de production reussi.
