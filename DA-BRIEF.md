# Landing page — setup terminé, en attente de la direction artistique

Branche `landing-2026`. Une seule page, douze blocs, dans l'ordre de lecture.
Le squelette est monté, testé et neutre : il ne préjuge d'aucune direction.

## Comment lancer

```
npx vite --port 5190
```

## Ce qui est en place

| Fichier | Rôle |
|---|---|
| `index.html` | la page entière, un bloc commenté par section |
| `css/tokens.css` | **le contrat de DA, le seul fichier à remplir** |
| `css/base.css` `layout.css` `motion.css` `components.css` | socle commun, aucune valeur en dur |
| `css/sections/00…11.css` | une feuille par section, structurelle |
| `js/lib/` | environnement, registre de sections, entrées, défilement, bandeau, compteurs |
| `js/sections/` | un module par section, montage et démontage isolés |
| `data/projects.js` | les 20 projets, avec un champ `face` design ou dev |
| `_archive/` | tout l'ancien site, intact, rien n'est perdu |

## La chronologie des douze blocs

L'ordre suit la lecture d'un visiteur qui ne te connaît pas encore.
On les traitera un par un, dans cet ordre.

| # | Bloc | Le seul travail du bloc | État |
|---|---|---|---|
| 00 | Cinématique de lancement | poser la marque, libérer la page vite | **fait** |
| 01 | Navigation | rester atteignable sans gêner | fonctionnelle, bascule de thème posée |
| 02 | Hero | dire qui, quoi, et la double compétence | structure, à écrire et mettre en scène |
| 03 | Bandeau de preuve | montrer que d'autres ont déjà confié | fonctionnel, 13 noms réels |
| 04 | Manifeste | une seule idée, en très grand | structure |
| 05 | Travaux | montrer les 20 projets sans les abîmer | fonctionnel, filtre design / dev |
| 06 | Disciplines | dire ce que tu prends en charge | structure |
| 07 | Méthode | rassurer sur le déroulé | structure |
| 08 | Parcours | donner la profondeur humaine | structure, 5 chapitres réels |
| 09 | À propos | le visage et les chiffres | structure, portrait au survol |
| 10 | Contact | obtenir le message | structure |
| 11 | Footer | dernière image de marque | structure |

## Direction artistique, état au 17 septembre 2026

Décidé avec toi, appliqué dans `css/tokens.css` :

| Axe | Valeur |
|---|---|
| Couleur | vert, une seule teinte, huit valeurs |
| Accent sombre | `#3EE07F` phosphore, contraste 11,2 sur le fond |
| Accent clair | `#0A6B42` en texte (6,0), `#0E7A3C` en surface (5,0) |
| Fond sombre | `#0B0F0C`, jamais noir pur, cassé de vert |
| Fond clair | `#F3F6F2`, cassé de vert |
| Modes | les deux, préférence système suivie, bascule dans la navigation |
| Famille esthétique | une seule pour tout le projet, registre premium et technique |

Proposé par moi, à valider ou à changer, un seul fichier à toucher :

| Rôle | Police | Pourquoi |
|---|---|---|
| Affichage | Space Grotesk | géométrique et technique, sans être froide |
| Texte | Manrope | chaude et très lisible en petit |
| Monospace | JetBrains Mono | vraie police de développeur, ligatures désactivées |

Reste à trancher quand tu veux :

1. **Les polices.** Si celles-ci ne te parlent pas, dis-le, elles se changent en une ligne.
2. **L'intensité du mouvement ailleurs.** La cinématique est le pic. Le reste de la page
   doit-il rester calme, ou continuer sur ce rythme ?
3. **Les références.** Si tu as des sites que tu admires, je mesure leurs valeurs
   réelles au lieu de les estimer à l'œil.

## Règles déjà actées, reprises de la direction validée

- Aucun push, aucun déploiement sans demande explicite.
- Aucune décoration sans fonction. Une animation sert la hiérarchie, la narration,
  le retour d'action ou un changement d'état.
- Défilement natif et réactif, jamais détourné.
- Les visuels de projet restent entiers, pas de recadrage destructif.
- Le second portrait se révèle au survol.

## Vérifié sur ce squelette

Aucune erreur console. Pas de débordement horizontal en 390 pixels.
La tabulation commence par le lien d'évitement puis suit l'ordre visuel.
Les 47 entrées au défilement se déclenchent, les compteurs atteignent leurs valeurs
réelles. La barre de navigation se retire en descendant et revient en remontant.
La cinématique ne se joue qu'une fois par session et se saute avec Échap.
En mouvement réduit, tout est affiché d'emblée et rien ne bouge.


## 00 — Cinématique de lancement, ce qui est livré

**L'idée.** Le site se compile devant le visiteur. Un terminal annonce en français clair
ce qui se prépare, puis tape la phrase d'accroche et la dépose exactement à sa place dans
le hero avant de s'effacer. Le terminal n'est pas un décor : c'est l'échafaudage qu'on
retire une fois la page montée.

**Pourquoi ça reste accessible.** Le journal ne dit que des choses vraies et
compréhensibles sans être développeur : le nombre de projets, le nombre de sections, le
thème détecté. Aucun jargon, aucune fausse commande de piratage.

**Ce que le visiteur peut faire, sans qu'on le lui demande.**

| Geste | Effet |
|---|---|
| ne rien faire | la séquence se joue en 2,9 s |
| bouger la souris | le panneau s'incline légèrement |
| une touche, un clic, un toucher | la séquence s'accélère |
| Échap ou le bouton Passer | sortie immédiate |

**Les garde-fous.**

- Sans JavaScript, le voile ne s'affiche jamais. La page reste utilisable.
- En mouvement réduit, la cinématique ne se joue pas du tout.
- Un filet libère la page au bout de 5,2 s même si une étape échoue.
- Jouée une fois par session, pas à chaque rechargement.
- La tabulation atteint le bouton Passer en deuxième position.
