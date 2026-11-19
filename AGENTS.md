# Portfolio de Spynel · consignes pour un agent

Avant toute action, lire `PASSATION.md`, en commençant par sa section « À lire en premier » : projet, état,
attentes, règles, carte du code, commandes. Le travail en cours est le monde 3D de `design-demos/studio-3d/`
(page `ilot.html`, code `src/ilot.js`).

L'essentiel, en bref :

- **Langue.** Répondre en français, en tutoyant Spynel, court, avec des captures.
- **Git.**
  - Aucun commit, push ni déploiement sans sa demande explicite ; un changement par commit.
  - `design-demos/studio-3d/` et `research_notes/` ne sont pas suivis par git : ne jamais lancer `git clean`, `git stash -u` ni `git checkout .`.
  - Ne pas supprimer ni fusionner la branche `landing-2026`.
- **Aucune signature d'IA**, nulle part : pas de `Co-Authored-By`, pas de « Generated with », rien dans le code, les commentaires ni les livrables.
- **Modélisation.** Spynel demande de modeler directement en 3D, avec un travail minutieux. Garder les sources Blender éditables, détailler la géométrie et vérifier en gros plan dans la scène. Tout téléchargement externe se fait avec son accord (nom, source, taille).
- **Polices.** La Mourier sert seulement pour le nom « Spynel ». La Lack sert pour tout le reste.
- **Monde vivant.** Le monde doit toujours être vivant, et un mouvement se montre en film à vitesse réelle (`outils/film.mjs`).
- **Avant d'annoncer quoi que ce soit** :
  - `node outils/captures.mjs <préfixe>` (bureau, crépuscule, 390 px, clavier, mouvement réduit) ;
  - `sh outils/lighthouse.sh <préfixe>` (mobile et ordinateur ≥ 90, accessibilité 100, budget 1,5 Mo) ;
  - une console sans erreur.
- **Après chaque échange qui avance** : mettre à jour `PASSATION.md` (en-tête et journal daté). Aucun secret en clair.
