# Le parcours, de l'arrivée à la sortie

Version du 19/12/2026, après le refus du « studio en coupe au scroll » (« ça affiche juste des éléments sur
les images [...] ça manque trop d'immersion ») et la consigne : un monde qu'on parcourt comme un jeu vidéo,
pensé de bout en bout, construit étape par étape, avec des outils gratuits.

## Ce qu'on retient de bruno-simon.com (version 2025, vue le 19/12)

- On n'y regarde pas des images : on est dans un monde 3D continu, en temps réel, qu'on parcourt soi-même.
- Il démarre petit : un îlot éclairé (la voiture, un lampadaire, un banc) au milieu du vide, « Click to start »
  et l'icône du son. Au clic, le monde s'ouvre tout autour.
- Tout vit : l'herbe et les feuillages ondulent au vent, des lucioles flottent, les lampes brillent.
- L'interface est dans le monde : son nom est écrit en grosses lettres 3D posées au sol, qu'on peut renverser
  avec la voiture ; les projets sont des lieux.
- La physique répond : caisses, lettres, quilles. On joue avant de lire.

Ce qu'on ne copie pas : la voiture, la nuit violette, le gazon. Notre monde, c'est un quartier de Cotonou en
fin d'après-midi, une maquette en argile mate, et sa maison-atelier.

## Les règles d'immersion de notre monde

1. **Un seul monde continu.** Pas de pages, pas d'images posées : la rue, la maison et ses étages sont une
   seule scène 3D. On change d'endroit en s'y déplaçant.
2. **On incarne Spynel.** Son personnage en feutre est l'avatar : on le fait marcher (clavier, manette tactile
   sur téléphone, ou clic pour aller à un endroit). La caméra le suit de haut, à 45°, comme une maquette.
3. **Tout vit, même sans nous.** Le vent dans les palmiers et le flamboyant, la bâche du kiosque qui bat,
   la poussière dorée dans la lumière, un zém qui passe au loin, des oiseaux, des ombres qui bougent avec les
   feuilles.
4. **Tout répond au contact.** Les lettres de son nom se renversent, les pots se bousculent, le portail grince
   et s'ouvre, les affiches se balancent quand on passe.
5. **L'interface est dans le décor.** Le nom en lettres de claustra, les projets accrochés dans les pièces,
   l'ascenseur pour les étages, la carte postale sur le toit. Un menu discret reste toujours là pour qui veut
   aller vite (et pour le clavier et les lecteurs d'écran).
6. **Le son est le monde.** La musique validée sort d'une radio dans l'atelier ; dehors, la rue : moteurs au
   loin, oiseaux, pas sur les pavés, le portail. Bas, réels, jamais de synthèse.
7. **Rapide partout.** Monde léger (moins de 3 Mo pour l'ouverture), ombres et détails réglés selon
   l'appareil, et une version sans 3D, lisible, pour les appareils qui ne suivent pas et pour le mouvement
   réduit.

## Le parcours, moment par moment

### 0. Avant même la 3D (0 à 1 s)
- Fond papier `#efece3`, le mot « kspynel. » au centre, et une ligne de chargement qui se dessine en motif de
  claustra (la trame de la police Mourier), brique par brique.
- Si l'appareil est trop faible ou si le visiteur préfère le mouvement réduit : on lui propose la version
  simple (ses travaux, son contact), sans le bloquer.

### 1. L'ouverture : l'îlot (étape 1, en cours)
- La scène apparaît : seulement un disque de rue éclairé par le soleil de fin d'après-midi, devant le portail
  de sa maison. Autour, le vide papier.
- Sur l'îlot : les lettres de son nom en argile, le portail en métal, un pan de mur en claustra, un palmier,
  un lampadaire solaire, des pavés autobloquants.
- La caméra respire doucement ; le pointeur la fait pivoter légèrement autour de l'îlot.
- Une étiquette dessinée à la main : « Entre » et l'icône du son (avec ou sans).
- Au clic : le monde s'ouvre. Un cercle qui s'élargit fait monter le quartier depuis le sol (pavés, murs,
  maisons, arbres), la caméra recule et monte pour montrer la maison entière, ouverte en coupe. La musique
  entre en fondu.

### 2. La rue (étape 2)
- On prend la main : Spynel apparaît au portail, fait un signe, et on le dirige.
- Petits plaisirs : pousser les lettres du nom, faire fuir les poules, s'asseoir sur le banc du kiosque.
- Les panneaux du quartier indiquent les étages (Affiches, Identités, Sites, Films, Toit).

### 3. La maison (étapes 3 à 7)
- Le portail s'ouvre, on entre. La façade avant est ouverte : on voit Spynel monter l'escalier.
- **Rez-de-chaussée, l'imprimerie** : les affiches sèchent sur le fil ; en passant, elles se balancent ; un
  clic en décroche une et l'approche de la caméra.
- **1er, l'atelier des marques** : les identités épinglées sur le liège ; la radio joue la musique.
- **2e, la salle des écrans** : les sites tournent sur les écrans ; un clic entre dans l'écran.
- **3e, la salle obscure** : les lumières baissent, le film se lance sur l'écran de la pièce.
- **Le toit** : la ville au coucher du soleil, la carte postale pour lui écrire, l'avion en papier qu'on lance
  pour envoyer le message.

### 4. La sortie
- Quand on quitte l'onglet, le son s'éteint en douceur et le titre de l'onglet dit « À bientôt ».
- En revenant, on reprend là où on était.

## Les outils (gratuits)

- **Blender 5.3** (installé) : toute la modélisation, par script, pour pouvoir reprendre chaque pièce.
- **three.js** : le rendu temps réel, la lumière du soleil et ses ombres, le vent, les effets d'apparition.
- **Rapier** (physique, libre) : quand viendra l'avatar et les objets qu'on bouscule.
- **ElevenLabs** (son abonnement) : les bruitages réels, peu et bas.
- Plus tard, si besoin : modèles libres CC0 (Quaternius, Poly Haven), à télécharger avec son accord.
