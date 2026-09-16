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
| 00 | Cinématique de lancement | poser la marque, libérer la page vite | plomberie posée, à mettre en scène |
| 01 | Navigation | rester atteignable sans gêner | fonctionnelle |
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

## Ce dont j'ai besoin pour appliquer la DA

Chaque réponse se pose directement dans `css/tokens.css`.

1. **Couleurs.** Un fond, un texte, un accent principal, et un accent secondaire si
   les deux univers doivent s'opposer. Donne-moi des valeurs exactes, ou une référence
   que je mesure moi-même.
2. **Clair, sombre, ou les deux.** Le socle gère les trois, il faut trancher.
3. **Typographie.** Une police d'affichage et une police de texte. Une troisième
   monospace si les métadonnées doivent avoir leur propre voix.
4. **Le geste signature.** La seule chose dont on se souviendra. Une par page, pas plus.
5. **L'intensité du mouvement.** Calme et précis, ou spectaculaire et continu.
6. **Les références.** Si tu as des sites ou des images, je mesure leurs valeurs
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
