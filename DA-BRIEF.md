# Landing page — direction artistique et blocs

Branche `landing-2026`. Une seule page. On construit un bloc a la fois.

```
npx vite --port 5190
```

## L'idee

**Le code devient image.**

Spynel ecrit du code et il en sort des visuels. Le site montre exactement ce
passage, dans les deux sens : la cinematique compile un mur de blocs de code en
images, et le survol d'une image la fait redevenir le bloc dont elle sort.

Trois voix, jamais plus :

| Voix | Ce qu'elle est |
|---|---|
| le decor | encre ou papier, aucune couleur propre |
| le code | une seule teinte verte, uniquement sur du monospace |
| le travail | les visuels des projets, seule vraie couleur de la page |

## Les valeurs

| Axe | Papier | Encre |
|---|---|---|
| Fond | `#FAFAF7` | `#0B0C0B` |
| Texte | `#101210`, contraste 18,0 | `#F2F3F0`, contraste 17,6 |
| Attenue | `#61665F`, 5,6 | `#9AA09A`, 7,3 |
| Action | encre, papier dessus, 18,0 | papier, encre dessus, 17,6 |
| Code | `#0B6B3A`, 6,3 | `#5BE49B`, 12,2 |

Les deux modes suivent la preference systeme, avec une bascule dans la barre.

| Role | Police |
|---|---|
| Affichage | Cabinet Grotesk 800 |
| Texte | Satoshi |
| Code | JetBrains Mono, ligatures desactivees |

Les trois viennent de Fontshare. A auto-heberger avant mise en ligne.

## Les blocs

| # | Bloc | Etat |
|---|---|---|
| 00 | Cinematique de lancement | **fait** |
| 01 | Navigation | fonctionnelle, bascule de theme, menu mobile |
| 02 | Hero | **fait** |
| 03 et suivants | a construire | un par un |

## 00 — Cinematique de lancement

Une ligne de commande s'ecrit, puis les douze blocs de code du mur se compilent
en visuels, un par un.

Il n'y a ni voile, ni ecran de chargement, ni doublure : ce sont les vraies
tuiles du hero qui se retournent. Sans JavaScript le mur est deja en images et
la page est complete. En mouvement reduit la scene ne se joue pas. Un filet
libere la page au bout de 4,6 s. Une seule fois par session.

| Geste | Effet |
|---|---|
| ne rien faire | la scene se joue en 2,2 s |
| une touche, un clic, un toucher | la scene accelere |
| Echap ou le bouton Passer | sortie immediate |

## 02 — Hero

La ligne de commande, la phrase en tres grand, les actions, puis le mur du
travail qui deborde volontairement sous la ligne de flottaison.

Chaque tuile a deux faces. Le survol et le focus clavier la retournent et
montrent le bloc de code dont sort le visuel : c'est la cinematique rejouee a
l'envers, une tuile a la fois. Le mur derive tres legerement sous le pointeur.

Piege a ne pas reintroduire : la face code contient un bloc interieur. Sans lui,
en `display: grid` ou `flex`, chaque `span` devient un element a part entiere et
le code se casse sur une ligne par mot.

## Regles actees

- Aucun push, aucun deploiement sans demande explicite.
- Aucune decoration sans fonction.
- Defilement natif, jamais detourne.

## Verifie

Papier, encre, 390, 1440, 1920, tactile, clavier, mouvement reduit, et sans
JavaScript. Aucune erreur console, aucun debordement lateral. Build de
production reussi.

Note : lancer le build avec `node ./node_modules/vite/bin/vite.js build`.
`npx vite` prend une version hors projet et echoue.
