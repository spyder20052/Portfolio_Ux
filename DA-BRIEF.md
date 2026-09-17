# Landing page — direction artistique et blocs

Branche `landing-2026`. Une seule page. On construit un bloc a la fois.

## Comment lancer

```
npx vite --port 5190
```

## Le principe de la direction artistique

**Le decor est neutre, toute la couleur vient du travail montre.**

C'est ce que disent les deux references fournies : un fond presque uni, une
typographie noire et massive, un bouton noir, et des cartes de projet vives qui
portent seules la couleur. Si le decor se met a crier, les projets ne sont plus
vus. Tout `css/tokens.css` decoule de cette phrase.

| Axe | Clair | Sombre |
|---|---|---|
| Fond | `#F4F4F5` | `#0E0E10` |
| Encre | `#111113`, contraste 17,2 | `#F4F4F5`, contraste 17,5 |
| Texte attenue | `#6B6B70`, 4,8 | `#A0A0A8`, 7,4 |
| Action | noir, blanc dessus, 18,9 | blanc, noir dessus, 17,5 |
| Teinte vive | `#0A7A45` | `#3DDC84` |

La teinte vive ne peint jamais une surface large. Elle sert au focus clavier et
a l'etiquette qui apparait au survol d'une carte, exactement comme les bulles
coloree des references.

| Role | Police |
|---|---|
| Affichage | Cabinet Grotesk 800 |
| Texte | Satoshi 400 a 700 |

Les deux viennent de Fontshare. A auto-heberger avant mise en ligne.

## Les blocs

| # | Bloc | Etat |
|---|---|---|
| 00 | Cinematique de lancement | **fait** |
| 01 | Navigation | fonctionnelle, bascule de theme, menu mobile |
| 02 | Hero | **fait** |
| 03 et suivants | a construire | supprimes, on les reprend un par un |

## 00 — Cinematique de lancement

**L'idee.** Le hero s'assemble sous les yeux du visiteur. Les cartes des projets
arrivent des bords de l'ecran en tournant, se rangent en eventail, puis le titre
se pose ligne par ligne.

**Ce qui la rend sure.** Il n'y a ni voile, ni ecran de chargement, ni doublure :
ce sont les vraies cartes du hero qui bougent. Sans JavaScript la page est
simplement deja assemblee, rien ne manque. En mouvement reduit la scene ne se
joue pas. Un filet libere la page au bout de 4,8 s. Une seule fois par session.

**Ce que le visiteur peut faire, sans qu'on le lui demande.**

| Geste | Effet |
|---|---|
| ne rien faire | la scene se joue en 1,9 s |
| une touche, un clic, un toucher | la scene accelere |
| Echap ou le bouton Passer | sortie immediate |

## 02 — Hero

Titre, eventail, phrase, actions. L'ordre vertical vient des references.

L'eventail est vivant : il suit le pointeur, une carte se souleve au survol et
au focus clavier, et son nom apparait dans une bulle coloree. Chaque carte est
un bouton atteignable au clavier avec son libelle complet.

Deux transformations separees par carte, volontairement : la position dans
l'eventail est calculee par `js/sections/hero.js` et animee par la cinematique,
l'interaction est en CSS pur. Sans cette separation l'animation d'ouverture
ecraserait le survol.

## Regles actees, reprises de la direction validee

- Aucun push, aucun deploiement sans demande explicite.
- Aucune decoration sans fonction.
- Defilement natif, jamais detourne.
- Le second portrait se revele au survol.

## Verifie sur ce qui est livre

Clair, sombre, 390 px, 768 px, tactile, clavier, mouvement reduit, et sans
JavaScript. Aucune erreur console, aucun debordement horizontal, la page tient
dans la hauteur de l ecran. Build de production reussi.
