# Rebranding 2026 - Spec de directions

## Lecture du brief

Portfolio personnel de Spynel Kouton, designer graphique et développeur web autodidacte, destiné à des clients, studios et recruteurs sensibles à la direction artistique autant qu'à la qualité d'exécution. Le site doit être sobre au repos et impressionnant en mouvement. L'expérience ne repose pas sur une accumulation d'effets, mais sur un mécanisme narratif unique qui traverse tout le parcours. La référence United Carriers est retenue pour sa continuité: les objets ne décorent pas la page, ils transportent l'histoire d'une section à la suivante. Cette logique est adaptée à un sujet personnel: le premier pixel créé sur un vieux téléphone devient progressivement carte, affiche, interface, identité puis système complet.

## Objectif

En moins de trente secondes, le visiteur doit comprendre qui est Spynel, d'où vient sa pratique, ce qu'il sait réellement faire et quels projets prouvent cette compétence. Le hero doit accueillir avec une présence forte, sans texte inutile. Les contenus secondaires restent petits, entre 12 et 16 px. Seuls les titres courts peuvent occuper une grande partie du cadre. Chaque interaction doit révéler du contenu réel: une autre facette du portrait, un détail de projet, une étape du parcours ou une compétence. Aucun avatar visiteur, aucun train, aucun générique séparé, aucune illustration générative et aucun décor sans fonction.

## Contenu commun aux trois directions

- Hero: Spynel Kouton, designer graphique et développeur web. Phrase courte: «Je transforme une idée en forme claire, puis en expérience réelle.»
- Origine: classe de 5e, cartes de visite, invitations et flyers; premiers travaux payés sur PixelLab avec un vieux Android; apprentissage autodidacte sur YouTube; stages après le bac; projets, contrats, transmission et collaboration aujourd'hui.
- Projets preuves: Vintage pour l'expérience produit, Snaki pour l'identité de marque, ArbitraChain pour les interfaces denses.
- Compétences réelles: UI/UX 90%, graphisme 90%, branding 85%, frontend 80%, backend 70%.
- Conversion: voir les projets ou prendre contact. Une intention par CTA, formulation stable.

## Trois directions

### A. Pixel Source

Le pixel est le protagoniste. Il entre seul dans le hero, déclenche le titre, devient masque photographique, puis révèle les projets. Forme issue du contenu: Spynel a commencé sur PixelLab, donc le pixel n'est pas un motif numérique générique mais le premier outil de son histoire. Thème sombre, blanc cassé et bleu cobalt. Composition asymétrique, image contenue dans une forme rectangulaire précise. Mouvement bref, contrôlé, sans inertie de scroll.

Ancrage créatif: projection «studio de référence» inspirée de la discipline narrative de Locomotive, mais avec un protagoniste propre à Spynel au lieu d'un effet emprunté.

### B. Table de travail

Le site se lit comme une table de création continue. Les vraies productions sont des feuilles et des écrans posés dans un même espace, avec un léger relief 2.5D. Forme issue du contenu: cartes, flyers, interfaces et identités sont traités comme les états successifs d'un même travail en cours. Thème clair, encre sombre et orange prélevé sur Snaki. Le portrait reste vivant grâce à un hover qui révèle une image alternative à l'endroit exact du pointeur.

Ancrage réel: United Carriers et Bearplus, dont les objets assurent la continuité entre les scènes. Ici, les objets deviennent les pièces du travail réel de Spynel.

### C. Index vivant

Le portfolio devient un index très lisible où chaque discipline ouvre immédiatement une preuve réelle. Le titre agit comme une fenêtre et les projets répondent au survol. Forme issue du contenu: Spynel ne sépare pas le design, la marque et le code; l'index montre leurs liens plutôt qu'une collection de cartes. Thème presque monochrome, accent bleu issu de Vintage. Entrées par volets typographiques et transitions rapides entre les sections.

Ancrage aléatoire: style 15 de la roulette Huashu, «Utility-First Colorful Docs», détourné en archive éditoriale de portfolio. La logique d'accès direct subsiste, l'apparence documentaire disparaît.

## Contraintes de mouvement

Personnalité premium et énergique, sans rebond cartoon. Signature easing: expo.out pour les entrées, power3.inOut pour les déplacements de scène. Durées: 120 ms pour une pression, 380 ms pour un hover visuel, 700 à 950 ms pour une entrée de section. Une animation importante maximum à la fois. Le scroll reste natif. Les séquences liées au scroll utilisent ScrollTrigger avec scrub faible entre 0.2 et 0.5, jamais une forte latence. Tous les effets se réduisent à une version statique avec prefers-reduced-motion.

## Format

Trois prototypes HTML complets, desktop 1440 x 900 comme cadre de comparaison, responsive jusqu'à 360 px. Chaque prototype contient hero, origine, projets, compétences et contact. Ils vivent uniquement dans `design-demos/` et ne remplacent aucun fichier du site avant validation explicite d'une direction.
