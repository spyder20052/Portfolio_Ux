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

Le fil du site est **la metamorphose** : la matiere enfermee dans la capsule du
titre en sort et prend la forme de chaque travail — elle s'arrondit en marque,
s'etire en affiche, se moule en ecran, prendra la forme du portrait, puis
redeviendra une capsule, le bouton de contact. C'est le titre du site, « Je
donne une forme aux idees », montre au lieu d'etre dit. (Deux autres fils ont
ete proposes et gardes pour d'autres occasions : la plongee dans la matiere, et
la lanterne.)

| # | Bloc | Ce qu'il fait au visiteur | Sa mecanique propre | Etat |
|---|---|---|---|---|
| — | Chargement | occupe l'attente | la matiere libre | **fait** |
| 00 | Ouverture | il agit avant de lire | il trace le cercle | **fait** |
| 01 | Navigation | ne gene jamais | deux marques, l'encre suit le sol | **fait** |
| 02 | Hero | **premier pic** | la matiere en cage, les chaines autour | **fait** — l'evasion est retiree pour le moment |
| 03 | La metamorphose | les trois gestes du metier | la matiere prend la forme du travail | **fait** — premiere tranche |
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

## 03 — La metamorphose

Des qu'on commence a descendre, la matiere **quitte la capsule du titre** — la
cage reste, vide — et vient au centre. Puis elle prend trois formes, les trois
gestes du metier, et a chaque fois le travail apparait dedans :

| Forme | Le travail | La phrase |
|---|---|---|
| un carre doux | le logo d'ArbitraChain | Une marque qu'on reconnait. |
| une affiche haute | une affiche des Campagnes BDE | Une image qu'on retient. |
| un ecran | le tableau de bord d'Arbitra | Une interface qu'on oublie. |

**La forme prend exactement la proportion du visuel** — 1 ; 0,562 ; 1,778 —
donc rien n'est rogne : c'est la matiere qui s'adapte au travail. Le travail
**sort du centre** de la matiere, qui s'eclaircit par un masque radial ; il ne
se pose pas dessus. Une seule structure de trace pour toutes les formes (un
rectangle a coins ronds dont la capsule, le carre et l'ecran ne sont que des
reglages), recalculee a chaque image : l'interpolation ne peut pas casser.

**Elle est liquide en mouvement.** Six gouttes suivent les coins et le milieu
des cotes avec un ressort amorti : quand la forme change, elles trainent, se
detachent jusqu'a trente-cinq pixels et se refondent. Au repos elles rentrent,
et le filtre de fusion s'arrete — il ne tourne que pendant le mouvement.

La scene est un calque fixe, parce que la matiere doit partir du titre encore a
l'ecran ; elle est rembobinable, rien n'est capture. C'est le script qui la
demande : sans lui, ou en mouvement reduit, les trois gestes sont poses avec
leurs visuels, et la cage reste pleine. Les trois visuels se changent en une
ligne chacun dans `index.html`.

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
