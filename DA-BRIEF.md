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
| Texte | Satoshi 300, 400, 500 | Fontshare |

A auto-heberger avant mise en ligne.

## Les blocs

| # | Bloc | Etat |
|---|---|---|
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
regulieres le long de la courbe ; le vivier compte un element de plus que
d'intervalles, si bien qu'une carte qui sort est reemployee a l'entree sans
jamais laisser de trou.

| Geste | Effet |
|---|---|
| ne rien faire | les chaines circulent, lentement |
| defiler | elles accelerent jusqu'a trente fois, s'etirent dans le sens du mouvement, puis se calment en une demi-seconde |
| remonter | elles repartent a l'envers |
| survoler une carte | tout s'arrete, la carte se leve, les autres s'attenuent, son nom parait, la pastille du titre montre cette realisation |
| survoler la pastille | elle s'ouvre, le flux s'arrete, le nom parait |
| toucher une carte | comme le survol, pendant 2,8 s |
| bouton pause | arrete tout ; le choix est retenu d'une visite a l'autre |

La pastille posee dans la phrase montre la realisation au premier plan de la
chaine du haut : le texte et le flux parlent de la meme chose au meme instant.

**Ce qui n'arrive jamais :** le defilement n'est pas detourne, aucune carte ne
recouvre un mot, rien ne bouge en mouvement reduit, et sans JavaScript la page
est une phrase et une action.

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
longue. Build de production reussi.
