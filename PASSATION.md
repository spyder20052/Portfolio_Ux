# Portfolio de Spynel · Rapport de passation

## À lire en premier · 20 décembre 2026, soir : le plan-séquence, tableau 1 construit

**Déclaré (Spynel).** Il a choisi « Le plan-séquence » parmi les trois directions de la planche.

**Fait et vérifié (observé).**
- Bible visuelle figée : `research_notes/da-3d/sequence/DESIGN.md` (6 couleurs, argile mate, un soleil bas en contre-jour, caméra à hauteur d'homme en 35 à 45 mm, Mourier pour le nom et Lack pour le reste, les cinq tableaux).
- **Tableau 1 « Le flamboyant »**, page `design-demos/studio-3d/sequence.html`, code `src/sequence.js`.
  - Composition et lumière dans Blender : `blender/tableau1.py`. Le script pose les modèles, peint le sol (dalles, fosse plantée du flamboyant), cuit toute la lumière du sol avec Cycles, et écrit `public/sequence/sol-t1.webp` (37 Ko ; 13 Ko en 1024 pour le téléphone) et `public/sequence/tableau1.json` (positions converties pour three.js).
    - Commande, depuis `design-demos/studio-3d` : `blender -b --factory-startup --python-exit-code 1 -P blender/tableau1.py -- public/sequence 2048 192` (environ 55 s), puis conversion du PNG en WebP avec sharp.
    - Aperçu Blender : ajouter `apercu`.
  - Temps réel :
    - le sol cuit est affiché tel quel ;
    - les modèles sont éclairés par un soleil et un ciel accordés à la cuisson, avec le rendu « Neutral » de three.js qui garde le rouge et le jaune ;
    - seul Spynel a une ombre calculée en direct ;
    - un ciel en dégradé (sauge vers or) et une brume ferment l'horizon.
  - Vie :
    - vent à rafales dans les arbres ;
    - pétales en ovales ;
    - poussière dorée au ras du sol ;
    - Spynel qui suit le pointeur des yeux, parle seul de temps en temps et salue à l'arrivée ;
    - tout ce qu'on touche réagit (zém rebondit et klaxonne, arbres frissonnent et lâchent des pétales, lampadaire oscille).
  - Défilement : la caméra lit le défilement par `ScrollTimeline` (repli sur `scrollY`), lissé, et glisse jusqu'au zém à 60 % de la page. Le texte s'efface en CSS (`animation-timeline: scroll(root)`). Cadrage propre au téléphone (`CLES_PORTRAIT`).
  - Chargement : le texte est là tout de suite, le monde apparaît en fondu. L'initialisation rend la main au navigateur entre les étapes (`cede()`).
- Mesures sur la production (`dist/sequence`, preview 5197), Lighthouse 12 :
  - mobile 95, 95, 94 et ordinateur 100, 100 ;
  - accessibilité et bonnes pratiques 100 ;
  - LCP mobile 2,0 s, TBT 200 à 260 ms ;
  - 1 336 Kio ;
  - aucune erreur console.
  - SEO 60 uniquement à cause du `noindex` voulu de la démo (seule règle en échec).
  - Rapports : `research_notes/da-3d/sequence/lighthouse/t1b-*`.
- Captures : `research_notes/da-3d/sequence/captures/t1-*`.
  - Bureau, défilé, 390 sans débordement.
  - Clavier : Tab sur le monde, Entrée le fait saluer, Tab vers le son.
  - Mouvement réduit : deux images à une seconde d'écart identiques au pixel près.
- Film à vitesse réelle : `research_notes/da-3d/sequence/films/tableau1-v1.mp4` (23 s, 30 i/s réguliers, pire image 50 ms ; canevas seul, sans le texte HTML).

**En attente** : son avis sur le tableau 1 avant d'attaquer le tableau 2 (le téléphone au guidon, une de ses interfaces qui défile pour de vrai). Rien n'est commité ; `design-demos/studio-3d/` n'est pas suivi par git.

## Point précédent · 20 décembre 2026, fin d'après-midi : vision à revoir, trois directions proposées

**Déclaré (Spynel).** Il refuse tout ce qui a été fait sur l'îlot et la maison en coupe : « Je n'aime pas du tout. C'est très mal fait, c'est vilain. Tout est vilain [...] placés en désordre [...] trop générique. Ce n'est pas agréable et fluide. Comme celui de Bruno. »
- Il garde **seulement** les modèles générés : le personnage, le zém, le flamboyant, les palmiers et le lampadaire.
- Il veut revoir la vision : un portfolio « magnifique et immersif du début à la fin », un travail d'expert, minutieux et sérieux, plus agréable et plus professionnel pour un designer UI/UX et développeur.

**Fait.**
- Veille : 32 sites capturés le 20/12 (showcase GSAP, Awwwards Three.js dont les sites du jour de décembre 2026, références connues). Captures : `research_notes/da-3d/vision-2/captures/`.
- Trois images de principe rendues dans Blender (EEVEE), avec ses seuls modèles validés : `research_notes/da-3d/vision-2/cles/{plan,course,planete}.png`. Script reproductible : `cles/cles.py` (`blender -b --factory-startup --python-exit-code 1 -P cles.py -- plan|course|planete sortie.png 64`). Ce ne sont pas des décors finaux.
- Planche de proposition : https://claude.ai/artifact/WdYCgX5XkhzKrLC8JSYikN (sources : `research_notes/da-3d/vision-2/planche/`). Elle contient le diagnostic, 18 références commentées, la méthode commune et les trois directions.

**Les trois directions.**
1. **Le plan-séquence (recommandée)** : un seul mouvement de caméra sans coupe, guidé par le défilement, cinq tableaux composés de la fin d'après-midi à la nuit (hero sous le flamboyant ; interface sur le téléphone du guidon ; mur d'affiches sous le lampadaire ; écran d'ordinateur la nuit ; au revoir et départ en zém pour le contact).
2. **La course** : on conduit le zém sur un boulevard en boucle, chaque projet est un arrêt. Très proche de Bruno Simon, et difficile sur téléphone.
3. **La petite planète** : Cotonou en miniature sur un astre qu'on fait tourner, un quartier par section. Proche de Messenger.

**Diagnostic de l'échec (hypothèse argumentée, à garder pour la suite)** : deux styles mélangés (modèles peints contre blocs lisses), tout vu de haut sans sujet, lumière beige plate sans ombre franche, crème sur crème, et les projets rangés dans une liste à côté du monde.

**Méthode commune proposée** : une bible visuelle (6 couleurs, argile mate, une lumière) ; lumière calculée dans Blender et figée dans les textures ; chaque image composée pour la caméra ; peu d'objets, finis en gros plan, aucun bloc brut ; interface petite en Lack.

**Résolu le soir même** : il a choisi le plan-séquence (voir plus haut). Rien n'est commité. L'ancien îlot (`ilot.html`) et la maison en coupe restent en l'état et ne servent plus de base.

## Point précédent · 20 décembre 2026 · La visite de la maison en coupe (refusée)

La démo `design-demos/studio-3d/ilot.html` permet de franchir le portail au clic, avec P sur le canevas, par le bouton d’entrée ou en approchant Spynel du seuil. La caméra rejoint le portail puis passe à la vue de la coupe. La molette, le balayage vertical, les flèches et la navigation par niveau desservent l’imprimerie, les identités, les sites, la projection et la terrasse. Échap ferme un projet puis permet de sortir. Le retour Rue restaure la caméra extérieure.

Les cinq niveaux sont dans `blender/coupe.blend`. Pour les reconstruire depuis le dossier de démo, lancer `blender --factory-startup -b --python-exit-code 1 -P blender/coupe.py -- /tmp`. Les outils de maillage communs à la rue et à la coupe sont dans `blender/maquette.py`. Le fichier `public/monde/coupe.glb` charge à l’entrée. Les visuels du catalogue s’appliquent aux cadres nommés à l’exécution dans `src/visite.js`. Le catalogue de 19 projets `src/travaux.js` est partagé avec `parcours.html`. Films et images en grand chargent à l’ouverture des fiches.

## Point précédent · 20 décembre 2026 · La rue modélisée dans Blender

Spynel a demandé de prendre le relais, puis a précisé « Ne genere rien d'inutile, tu dois faire de la modelisation 3d toi meme » et « Je veux vraiment un travail minitieux, d'expert en modelisation 3D ». La rue est désormais modélisée directement dans Blender, dans l'esprit de la maison-atelier et de la rue de Cotonou validées.

- Source éditable `design-demos/studio-3d/blender/rue-atelier.blend` et script de construction `blender/rue-atelier.py`. Export web `design-demos/studio-3d/public/monde/rue-atelier-web.glb`. Les sources d'affiches sont les visuels du portfolio déjà présents dans `public/affiches/fil/`.
- L'îlot montre les deux voisines, la maison-atelier avec claustra ajouré, vitrine en retrait, pergola et terrasse, le muret, le portail coulissant, les jardinières, le banc et le kiosque en bois. La bâche à plis suit les rafales. Le portail répond au clic ou à **P** sur le canevas focalisé. Son obstacle suit son déplacement.
- La porte d'entrée existe côté rue. La maison en coupe reste l'étape suivante. L'ancienne maquette `etage-rdc.html` contient déjà la sélection d'affiches, le parcours de la coupe reste à construire en 3D.
- Le cadrage a été élargi sur ordinateur pour garder le toit et le mobilier dans l'image. La police Lack de l'îlot est sous-ensemblée et le chargement utilise le décodeur Draco glTF.
- Le premier dessin mobile prépare géométrie et ombres par lots derrière le rideau. Lighthouse 12 en production : **1 462 Kio**, ordinateur **99 / 99**, mobile **94 / 64 / 94**, accessibilité et bonnes pratiques **100**, zéro erreur console. Le LCP simulé aberrant du mot de chargement a persisté sur un passage (9,5 s, contre 2,0 s sur deux passages, temps de blocage 230 à 240 ms sur ces deux passages). Des essais sur téléphone réel restent à faire avec le nouveau décor.
- Les contrôles de cette reprise sont dans `research_notes/da-3d/experience/ilot-v13-atelier-*` : bureau, 390 px, crépuscule, clavier, mouvement réduit, gros plan et film de 16 s. L'aperçu de production a été vérifié sur le port local 5196.
- Pour réexporter, lancer Blender avec `--python-exit-code 1 -P blender/rue-atelier.py -- <dossier-de-sortie>` puis passer le GLB dans `blender/resserre.py` à qualité 60. Le GLB Draco et AVIF pèse environ 151 Kio. Le fichier Blender garde huit collections distinctes, les modificateurs de biseau et les trois images empaquetées.

Les sections ci-dessous retracent la passation de Claude et l'état d'avant la reprise.

## À lire en premier · 20 décembre 2026 : passation à Codex, le monde 3D « l'îlot »

**Pourquoi cette passation.** Spynel, le 20/12 à midi : « Ça prend trop de temps et le decor est toujours
trop vide, ecris le document de passation parfaitement je vais demander a Codex de prendre le relais un peu
pour m'ameliorer tout ça et entamé la suite... ». Cette section se suffit à elle-même : lire ensuite
« Reprendre en deux minutes », « Commandes utiles », « Problèmes connus », et les dernières entrées du journal.

### Le projet en une phrase

Le nouveau portfolio de Spynel Kouton (designer et développeur à Cotonou) est **un monde 3D illustré en
temps réel**, de niveau primé, inspiré de bruno-simon.com. Le visiteur y voit Spynel, un personnage en
argile, vivre dans un coin de Cotonou contemporain et chic, et explore ses réalisations par le jeu.

Direction retenue le 19/12 : **B, la maison-atelier en coupe**. Un étage par section, et un simple
défilement, sans conduite de véhicule. Référence visuelle de la cible :
`research_notes/da-3d/studio/genere/reference-maison-coupe-rue.jpg`. On y voit la maison en coupe, avec :
- un rez-de-chaussée d'affiches et de sérigraphie ;
- une table à dessin ;
- un bureau à écrans ;
- une salle de projection ;
- un toit-terrasse ;
- autour, une rue pavée, des jardinières, des murets, un kiosque et des maisons cubiques.

La démo en cours, **l'îlot**, est une tranche verticale : la rue devant la maison, avant d'y entrer.

### Ce qui existe et marche (observé le 20/12, midi)

`design-demos/studio-3d/ilot.html` + `src/ilot.js` (1 030 lignes) + `src/son.js` (vite 8, three 0.187) :
- **Personnage** :
  - Spynel est généré sur HY 3D (50 000 faces, texture 1024), avec le squelette Quaternius UAL (CC0).
  - Six animations : Idle, Walk, Idle_Talking, Interact, Crouch_Idle, Dance.
  - Il se promène seul sur la venelle (aller-retour). Au zém, il pose la main puis lui parle ; sous le flamboyant, il s'accroupit ; il danse si le son joue.
  - On le fait marcher au clic sur le sol ou aux flèches. Touché, il salue.
  - Allure ×1,5 (`ALLURE`, `?allure=`).
- **Décor (modèles HY 3D)** :
  - le flamboyant et deux palmiers, avec vent à rafales et pétales qui tombent ;
  - le zém jaune, qui rebondit et klaxonne au toucher ;
  - le lampadaire solaire, qui oscille et s'allume au crépuscule.
- **Le nom « Spynel »** en lettres Mourier extrudées, planté dans un massif. Touché (ou Entrée au clavier), il tombe à la renverse en vague puis se relève.
- **Sol** peint dans un canevas (`peintSol`) : dalles claires, venelle en pavés à chevrons bordée de crème, massif de gazon, fosses d'arbres. Ombres de nuages dans le shader du sol.
- **Vie** : poussière dorée, papillons de nuit autour de la lampe, caméra qui respire, cycle fin d'après-midi → crépuscule en 150 s (`?heure=0..1` pour le figer).
- **Son ElevenLabs** (validé par Spynel) : musique afro mélodique, ambiance, pas, feuilles, klaxon. Rien ne se charge avant un clic sur « Mettre le son ».
- **Collisions** : `OBSTACLES` (cercles) avec `degage` et `contourne`. Spynel contourne troncs, zém et mât, et ne traverse plus rien (vérifié).
- **Accessibilité** : canevas focalisable avec description, flèches, Entrée. En mouvement réduit, rien ne bouge (vérifié).
- **Mesures** (production, Lighthouse 12) :
  - 1 377 Kio, sous le budget de 1,5 Mo ;
  - ordinateur 94 à 100 ;
  - mobile 87 à 89, avec un passage sur 3 ou 4 à 62 (problème ouvert) ;
  - Accessibilité 100, Bonnes pratiques 100 ;
  - SEO 60 : `noindex` voulu sur la démo, à retirer à l'intégration ;
  - console propre ;
  - 60 i/s déclaré par Spynel sur son téléphone (avant les derniers ajouts).
- **Captures de l'état actuel** : `research_notes/da-3d/experience/ilot-v12-passation-{bureau,crepuscule,390,clavier,calme}.jpg`.

### Ce que Spynel reproche et attend maintenant (déclaré)

1. **Le décor est « toujours trop vide »**, et « ça prend trop de temps ». Il veut aller « beaucoup plus loin dans la personnalisation et la conception d'espace 3D aménagé » : une rue riche, habitée, qui raconte qui il est, au niveau de sa référence.
   - Le plan est prêt : `research_notes/da-3d/experience/amenagement/` (`plan-ilot.jpg`, `README.md`), 14 pièces numérotées : maison-atelier avec vitrine d'affiches de ses projets, muret et portail à lattes, haies, jardinières, banc, kiosque à bâche bleue, deux maisons voisines, poule et poussins.
   - Il n'a pas validé ce plan : il a jugé la démarche trop lente. **Il attend un résultat visible et dense, vite.**
2. **« Entamer la suite »** : la suite de l'interface, c'est-à-dire la maison en coupe (hypothèse forte, non confirmée par lui). Le portail de la maison de l'îlot y mène : on entre, on monte d'étage en étage, chaque étage est une section du portfolio, avec ses vraies réalisations.

### Règles non négociables (toutes venues de lui)

- **Langue** : on lui parle en français, en le tutoyant, court, avec des captures. Il juge sur ce qu'il voit, pas sur des explications.
- **Rien n'est commité.** Tout `design-demos/studio-3d/` et tout `research_notes/` sont **non suivis par git** : un `git clean` les effacerait.
  - Pas de commit, de push ni de déploiement sans sa demande explicite.
  - Un changement par commit.
  - Ne jamais supprimer ni fusionner la branche `landing-2026` (branche courante).
  - Ne pas intégrer la démo dans le `index.html` du portfolio sans son accord.
- **Aucune signature d'IA**, nulle part : commits, code, commentaires, fichiers, livrables. Pas de « Co-Authored-By », pas de « Generated with ».
- **Pas de monde en primitives par script.** Les objets viennent d'un générateur 3D (HY 3D) ou de bibliothèques CC0, et seulement avec son accord pour chaque téléchargement (nom, source, taille).
  - Le sol peint et les lettres extrudées dans sa police sont acceptés.
  - Le quartier modélisé par script (`blender/quartier.py`, `ouverture.html`) a été refusé : « C'EST TROP VILAIN ».
- **DA** : miniature en argile illustrée, mate, lumière chaude, jamais réaliste.
  - Un Cotonou **contemporain et chic** : pavés, bordures, massifs taillés, maisons cubiques crème ou vert sauge, claustras en briques, lattes de bois, lampadaires solaires.
  - Jamais de tôle, de citerne, de fils électriques, de gouttières, de terre battue ni de sable : ça se lit comme rural et daté (refusé deux fois).
- **Polices** : la Mourier (`blender/mourier.otf`) **seulement pour son nom**, écrit « Spynel » (S capitale, puis minuscules : les capitales Mourier sont illisibles). La Lack pour tout le reste.
- **Vie permanente.** Un monde « mort » est refusé : vent visible, particules, personnages et animaux qui font des choses, réactions au toucher. Montrer la vie en **film à vitesse réelle**, pas en image fixe.
- **Personnage** :
  - ne jamais réduire ses faces ni sa texture (sous 50 000 faces, les coutures de texture cassent : « monstrueux ») ;
  - toujours vérifier un allègement en gros plan, avant/après ;
  - allure réelle trop lente à l'écran : presser ×1,25 à ×1,5.
- **Son** : réel seulement (ElevenLabs, connecteur de session). Jamais de synthèse en code. Peu et bas.
  - Générations payantes au plus juste : une variante par essai, estimation avant une série.
  - Ne jamais demander ni écrire sa clé.
- **Qualité web** (`~/.claude/CLAUDE.md`) :
  - Lighthouse mobile et ordinateur ≥ 90, Accessibilité 100, budget 1,5 Mo, console propre ;
  - les cinq captures (bureau, 390, clavier, mouvement réduit, plus crépuscule ici) avant d'annoncer quoi que ce soit ;
  - un effet qui fait échouer un seuil s'optimise, il ne se supprime pas sans son accord.
- **HY 3D** (https://hy3d.tencent.ai, son compte) :
  - 4 générations gratuites par jour, image → 3D ;
  - quota du 20/12 épuisé ;
  - mention « généré par IA » obligatoire si les modèles sont publiés (conditions 6.6).
- **Après chaque échange qui avance** : mettre à jour ce rapport, lancer `~/Passation/outils/sync.sh`, et noter ses retours de goût (`python3 ~/.claude/skills/gout-spynel/scripts/note.py ajoute …`).

### Carte de `src/ilot.js` (repères `// ----------`)

| Section | Contenu |
|---|---|
| rendu, scène, caméra | `WebGLRenderer`, brouillard, `OrbitControls` limités, `mobile`, `calme` (mouvement réduit ou `?calme`) |
| lumière, heure | `HEURES` (couleurs du soleil, du ciel, du fond), `regleHeure`, `PERIODE = 150` s |
| promenade, sol | `PLAN` (**source unique des positions**), `TOUR` (courbe de la venelle), `MASSIFS`, `FOSSES`, `peintSol()` (canevas 2048, 1024 sur téléphone), ombres de nuages dans `sol.material.onBeforeCompile` |
| vent, rafales | `venteux()` injecte un balancement dans les matières des arbres ; `rafale(x, t)` donne un front de vent qui traverse d'ouest en est |
| ressorts | `ressort(raideur, amorti)`, pour tout objet qui rebondit au toucher |
| chargement | `MODELES` (`*-web.glb` ; `?lourd` charge les originaux), `poseArbre`, zém, lampadaire et sa `lumiere` (vitre, halo, flaque, sans vraie lumière) |
| nom | lettres Mourier, `renverse(i)`, `lettresAvancent(dt)` |
| pétales, poussière | `NB_PETALES`, `faitTomber(n)`, `poussiere` (points additifs, papillons la nuit) |
| obstacles | `OBSTACLES`, `degage(p)`, `contourne(d)` |
| promenade de Spynel | états `balade`, `bout`, `arret`, `aller`, `attente`, `rejoint`, `manuel`, `salue` ; `anime(nom)`, `marcheVers`, `uZem` |
| son, pas | `src/son.js` (`active`, `joue` importé sous le nom `bruit(nom, {pan, hauteur, volume})`, `sonActif`, `prefere`) ; pas détectés sur les os des pieds |
| toucher, cadrage, boucle | raycast `viseDepuis(s)` (même décalage que la caméra qui respire), `touchables`, cadrage portrait, boucle de rendu, `window.ilot` (accès de test : `aller(x, z)`, `renverse`, `OBSTACLES`…) |

Paramètres d'URL : `?heure=0..1`, `?allure=`, `?lourd`, `?calme`, `?mesure` (compteur d'images/s pour le téléphone).

### Chaîne des modèles (de HY 3D au fichier web)

1. Spynel génère les **images d'entrée** avec son propre outil d'images, à partir de nos consignes.
   - Prêtes : `research_notes/da-3d/studio/genere/objets-ilot/06-poule-et-poussins.png`, `07-kiosque-bache-bleue.png`, `08-banc.png`, `09-jardiniere.png`.
   - À faire : la **planche 3** (maison-atelier fermée, muret avec portail, deux voisines). Sa consigne est dans `research_notes/da-3d/experience/amenagement/README.md`.
2. **HY 3D**, image → 3D, 50 000 faces, export GLB.
   - Brut rangé dans `design-demos/studio-3d/blender/hy3d/<nom>-v1-brut.glb`.
   - Téléchargement seulement avec son accord.
3. `blender -b -P blender/allege.py -- <brut.glb> <sortie.glb> <triangles> <hauteur_m>` : allège, met à l'échelle et pose au sol. On en garde un `.blend` dans `blender/hy3d/blend/`.
4. `blender -b blender/hy3d/blend/<nom>.blend --python-exit-code 1 -P blender/reduit.py -- <sortie-web.glb> [taille=512] [qualite=82] [faces=N] [qpos=13] [qnorm=10] [qtex=11] [anims=…]` : version web.
5. `python3 -I blender/resserre.py <web.glb> <final.glb> 60` : textures en AVIF, pistes d'animation au repos retirées, Draco de Blender intact. Il utilise `blender/avif.mjs`, qui prend `sharp` dans `design-demos/studio-3d/node_modules`.
   - Exception, le flamboyant : `node blender/reencode.mjs <web.glb> <final.glb> 11 8 11 60` (gltf-transform 4.5.1, à reprendre du cache npx ou via `npx @gltf-transform/cli`), qui le réduit de 387 à 258 Ko.
   - Sur les autres modèles, ce réencodage grossit le fichier.
6. Contrôler en gros plan avant/après avec `voir.html?m=<nom>&fixe` et `outils/compare-modeles.mjs`.

Réglages utilisés à l'étape 4 :

| Modèle | Réglages | Taille finale |
|---|---|---|
| Personnage (`perso-anime.blend`) | `taille=1024 qualite=74 qpos=11 qnorm=8 anims=Idle_Loop,Walk_Loop,Idle_Talking_Loop,Interact,Crouch_Idle_Loop,Dance_Loop` | 450 Ko |
| Zém | `faces=14000` | 139 Ko |
| Palmier | `faces=12000` | 128 Ko |
| Lampadaire | `faces=10000` | 53 Ko |
| Flamboyant | `qpos=11 qnorm=8`, **sans réduction de faces** | 258 Ko |

Squelette : `blender/squelette.py` (UAL, `blender/quaternius-ual/`). Lettres : `blender/lettres.py`.

**Ce qui a été essayé et ne marche pas** (ne pas refaire) :
- réduire les faces du personnage ou du flamboyant : la texture glisse aux coutures, même avec les normales reprises ;
- retirer les normales et les recalculer dans la page : facettes sur le zém ;
- réencoder le Draco du personnage avec gltf-transform : +16 % ;
- monde en primitives par script : refusé.

### Comment je reprendrais (recommandation, à confirmer avec lui)

1. **Densifier vite et de façon visible**, au lieu d'attendre 4 générations par jour :
   - tester tout de suite une génération HY 3D de **tout le fond de rue d'un bloc** (maisons, murets, haies) à partir d'un recadrage de sa référence, posée en décor de fond ;
   - en parallèle, chercher un pack CC0 de mobilier urbain moderne compatible avec le rendu argile (lui demander avant tout téléchargement) ;
   - remplir ensuite avec les pièces 06 à 09 (poule, kiosque, banc, jardinière) ;
   - lui montrer un **film** du résultat, pas un plan.
2. Puis **la maison en coupe** : entrer par le portail, la caméra monte d'un étage à l'autre au défilement, et chaque étage présente ses réalisations (`public/Projets/`, `design-demos/studio-3d/public/travaux/`, `design-demos/studio-3d/public/affiches/`). Le dossier de conception de la direction B est dans `research_notes/da-3d/studio/` (dont `DESIGN.md`).
3. **Corriger la performance mobile** (TBT et LCP, voir Problèmes connus) avant toute mise en ligne, et **trier `public/`** : le build copie 14 Mo de modèles, originaux compris.

## Point précédent · 20 décembre 2026, midi : décor replacé, collisions, plan d'aménagement « Le coin de Spynel »

**Observé.** `design-demos/studio-3d/ilot.html` + `src/ilot.js`.
- Le décor suit un plan (`PLAN`) :
  - la venelle pavée traverse en arc doux ;
  - le flamboyant, les palmiers, le zém et le lampadaire se tiennent derrière les bordures ;
  - le nom est dans son massif.
- Spynel ne traverse plus rien : cercles d'obstacles, il les contourne et en reste au moins à 24 cm (testé sur les 4 objets).
- Plan d'aménagement complet : `research_notes/da-3d/experience/amenagement/` (`plan-ilot.jpg`, `README.md`). L'îlot devient la rue devant sa maison-atelier :
  - vitrine d'affiches de ses projets ;
  - kiosque, banc, haies, muret à portail ;
  - deux maisons voisines.

Production : 1 377 Kio. Mobile 87 à 89, avec un passage aberrant sur quatre à 62 (non résolu). Ordinateur 94 à 100. Accessibilité et Bonnes pratiques 100, console propre.

**Bloqué.** Quota HY 3D du 20/12 épuisé (« Benefits used up · 0 »). Il manque la planche 3 (maisons, muret), que Spynel doit générer : la consigne est dans le README du plan.

**Rien n'est commité.**

**Suite.**
- Son avis sur le plan.
- La planche 3.
- Les 4 générations du jour 1 : maison-atelier, kiosque, banc, jardinière.

## Point précédent · 20 décembre 2026, fin de matinée : l'îlot sous le budget, sol réaménagé


**Observé.** `design-demos/studio-3d/ilot.html` + `src/ilot.js`. L'îlot est illustré, avec :
- Spynel (50 000 faces, texture 1024, doigts détendus), son zém, le flamboyant, deux palmiers et le lampadaire solaire ;
- le nom « Spynel » en Mourier, qui tombe à la renverse quand on le touche ;
- le son, le cycle du jour et la vie (rafales, pétales, poussière, papillons, nuages, gestes).

Le sol, d'abord en latérite et sable, est devenu, à sa demande et d'après sa référence (maison en coupe, rue pavée) :
- des dalles de béton clair ;
- une venelle en pavés gris à chevrons, bordée de crème ;
- un massif de gazon sous le nom et des fosses d'arbres plantées.

Production : **1 390 Kio** (budget tenu). Ordinateur 100. Mobile 87 à 91, avec des passages aberrants à 62–65 (voir Problèmes connus). Accessibilité et Bonnes pratiques 100, console propre.

**Rien n'est commité.**

**Suite.**
- Son avis sur le sol.
- Le mobilier de rue moderne à générer sur HY 3D : jardinière et haie taillée, muret crème avec portail à lattes, banc, kiosque, façades cubiques en fond.
- La « suite de l'UI » : à préciser avec lui (hypothèse : la maison en coupe, un étage par section).

## Point précédent · 20 décembre 2026, matin : l'îlot (tranche verticale) est vivant, son avis attendu

**Observé.** `design-demos/studio-3d/ilot.html` + `src/ilot.js` : îlot illustré avec Spynel (HY 3D, rig
UAL), zém, flamboyant, deux palmiers, lampadaire solaire ; son ElevenLabs validé ; cycle fin d'après-midi
→ crépuscule (150 s), lampe qui s'allume ; vent à rafales, pétales, poussière dorée, papillons, ombres de
nuages, caméra qui respire, gestes du personnage. 1 435 Kio, mobile 91, ordinateur 99, 60 i/s sur son
téléphone (mesuré avant l'ajout de la vie). **Déclaré** : « 60 i/s, c'est fluide » ; son validé ;
« trop morte » corrigé le 20/12 (journal). **Rien n'est commité.** Suite : son avis sur la vie, puis
poule et poussins, kiosque, banc, jardinière sur HY 3D (quota du 20/12 épuisé), lettres SPYNEL en
Mourier, tri de `public/` (27 Mo copiés au build) avant tout déploiement.

## Point précédent · 19 décembre 2026, soir : ouverture 3D temps réel refusée, la modélisation doit venir d'ailleurs

**Observé.** `design-demos/studio-3d/ouverture.html` + `src/ouverture.js` : quartier modélisé par script
(`blender/quartier.py`, export `public/monde/quartier.glb`, 420 Ko après passage des claustras en
instances), îlot rond éclairé avec « Entrer » et le son, onde qui lève le quartier, orbite, lettres
SPYNEL en Mourier qui basculent, portail qui coulisse (touche O). Lighthouse : ordinateur 97 / a11y 100 /
bonnes pratiques 100 / SEO 60 (noindex de démo), LCP 1,2 s ; mobile 36, LCP 7,0 s, TBT 5,1 s (le rendu
WebGL bloque le fil, à reprendre).
**Déclaré (Spynel).** « C'EST TROP VILAIN ET PAS VRAIMENT MODERNE, TOUT EST TROP MORT SANS VIE... JE VEUX
UN TRAVAIL DE PRO ET D'EXPERT EN MODELISATION ET EN ANIMATION 3D ». Avant cela, le parcours en images
(`parcours.html`) était refusé comme « pas immersif » : il veut un monde qui ressemble à un jeu vidéo,
comme bruno-simon.com, et me laisse penser toute l'expérience (parcours écrit dans
`research_notes/da-3d/experience/parcours.md`).
**Leçon.** Plus de monde en primitives par script : les modèles viennent d'un générateur 3D à partir de
ses images validées (Meshy, s'il prend l'abonnement), de bibliothèques CC0 de qualité (téléchargement
seulement avec son accord, fichier, source, taille) ou d'un modeleur. Mon rôle : mise en scène temps
réel, animation, vie, interaction, son, performance.

## Point précédent · refonte 3D : le studio en coupe ; DA figée dans research_notes/da-3d/studio/DESIGN.md (19 décembre 2026)

**Décision du 19 décembre (déclarée par Spynel).** Pas de conduite : « Un simple scroll est suffisant ».
Direction **B, la coupe** retenue : sa maison-atelier vue en perspective, chaque étage est une expérience,
le passage d'un étage à l'autre doit impressionner, avec un sound design complet (musique lo-fi et
bruitages jusqu'aux plus petits, sur son abonnement ElevenLabs). Le visiteur garde un point de vue large
et personnalisable. Le personnage 2D en sprites est conservé : beau, attachant, beaucoup d'animations
selon le contexte, l'action et l'interaction. A (Zém) et C (Ganvié) sont écartés.

**Dossier de conception créé** : https://claude.ai/artifact/GaA7jVF7gkhweHDeYmiyrG (sources dans
`research_notes/da-3d/studio/`). Il propose :
- une maison étroite, de la rue au toit : Rue (arrivée, entrée avec ou sans le son), RDC imprimerie
  (affiches et campagnes), 1er atelier des marques (identités, la radio qui joue la musique), 2e salle des
  écrans (sites et interfaces), 3e salle obscure (films), Toit (à propos, contact en avion de papier),
  plus une cave cachée (labo) ; une transition propre à chaque passage (façade qui se décolle,
  monte-charge, goutte de peinture devenue lumière, coupure de courant, trappe) ;
- une caméra sur rail pilotée par le défilement, avec rotation de ±40°, zoom, vue d'ensemble et clavier ;
- trois styles de personnage à départager (S1 pantin gouache, S2 papier découpé en couches recommandé,
  S3 cartoon à contour), un pantin en pièces animé dans Blender, calques corps, visage et objet, environ
  35 animations ;
- le son : un morceau afro mélo lo-fi en pistes qui s'enrichit en montant, sorti d'une radio spatialisée,
  et 26 bruitages avec leurs prompts ElevenLabs ;
- 5 prompts à générer maintenant : 3 feuilles du personnage, l'image clé de la maison, un essai de musique.

**Ce qui attend Spynel.** Étages et répartition validés le 19/12 ; générer les 3 feuilles
et choisir un style ; générer l'image clé et l'essai de musique. Rien n'est codé avant.

## Point précédent · trois mondes proposés (19 décembre 2026, matin), B retenu le jour même

**Nouveau cap.** Le 19 décembre 2026, Spynel veut « reprendre le portfolio complètement » : une expérience
3D immersive au niveau d'un site primé, inspirée du portfolio de Bruno Simon (la voiture) sans le copier.
DA illustrée, cartoon ou arcade, jamais réaliste. Un personnage 2D animé par planche de sprites dans un
monde 3D, comme guide du parcours (le mélange 2D dans 3D de Colibro et Génie en coupe). Le site doit être
rapide et pensé pour téléphone, tablette et ordinateur. Méthode voulue : DA validée d'abord, puis une
section à la fois. La version en ligne est hors service (déclaré par lui, non vérifié ce jour).
Le hero Lo-Fi « Hors ligne » (point du 26 novembre ci-dessous) est mis de côté par ce nouveau cap.

**Fait le 19 décembre.** Recherche (14 sites 3D vérifiés, 70 images Pinterest sur 9 tableaux et 4
recherches, compte Pinterest connecté par lui dans le navigateur intégré), puis une planche :
https://claude.ai/artifact/7dGHs5tXmHkyyKMBAeKoAp (sources dans `research_notes/da-3d/`). Elle propose :
- **un guide commun** : Spynel en pantin de papier peint à attaches parisiennes, seule figure plate du
  monde ; la feuille se retourne quand il tourne (geste Paper Mario) ; animation par rig de découpe dans
  Blender, rendue en planches de sprites ;
- **A · Zém (recommandée)** : un Cotonou-jouet traversé en zémidjan, chaque projet est une boutique avec
  une enseigne peinte à la main façon enseignes de coiffeurs ;
- **B · La coupe** : la maison-atelier ouverte en coupe, descendue étage par étage au défilement ;
- **C · Ganvié la nuit** : archipel sur pilotis en pirogue, la lagune s'allume au fil des visites.
Plus le parcours de A en 8 étapes, la chaîne de fabrication (dessin généré, Meshy ou TRELLIS.2, reprise
dans Blender par scripts), les budgets et 4 prompts (pantin, puis une image clé par monde).

**Ce qui attend Spynel.** Choisir A, B, C ou un mélange ; valider le style du pantin ; générer les 4
images avec les prompts. Rien n'est codé avant son choix.

**Constats qui comptent.** three.js seul prend 195 à 228 Ko gzip : pas de React, budget JS presque plein.
Le monde complet dépassera 1,5 Mo sur la visite : la limite vaut pour le premier chargement, à faire
valider. Aucun portfolio 3D primé d'un auteur établi en Afrique n'a été trouvé.

## Point précédent · hero « Hors ligne » Lo-Fi, choix de piste attendu (26 novembre 2026), mis de côté le 19 décembre

**En cours.** Spynel refait son portfolio à partir de la version en production. Le 20 novembre 2026, il a
abandonné la refonte `landing-2026` (« Finalement je n'aime plus le design, je veux qu'on parte sur la
version en prod actuelle »). Depuis le 21 novembre, on conçoit un nouveau **hero nocturne en parallaxe**,
en démo autonome dans `design-demos/hero-nuit/demo/` : direction « Hors ligne », puis « Ton nom dans le
ciel », puis « Le mur », passé le 23 novembre en **DA full Lo-Fi** avec une police pixel sur mesure
(« Nuit »). Le margouillat a été retiré à sa demande.

**Ce qui attend Spynel.** Le 23 novembre à 9 h 46, il a écrit : « J'aime beaucoup cette DA mais on peut
faire beaucoup mieux et la responsive est eclaté ». Le responsive a été corrigé sur 14 formats, puis
trois pistes lui ont été proposées pour « faire beaucoup mieux » :

- **A. La radio de nuit** (recommandée) : « ▸ LECTURE » lance une boucle afro mélo lo-fi générée sur
  ElevenLabs, la scène vit sur le temps (lampe qui respire, lucioles, compteur de cassette) ;
- **B. La vraie nuit de Cotonou** : le ciel suit l'heure réelle (lune, aube, étoile filante, nuages) ;
- **C. La bande qu'on rembobine** : le défilement fonctionne comme une cassette et plonge dans le champ
  où se trouvent les travaux.

**Aucune réponse n'est consignée.** Toute prochaine action commence par sa réponse.

**Interdits du moment**

- Pas de commit, pas de push, pas de déploiement sans demande explicite ; un changement par commit.
- Ne pas intégrer la démo dans `index.html` sans son accord ; rien n'est commité dans `design-demos/hero-nuit/`.
- Ne pas supprimer `landing-2026` ni la fusionner.
- Ne jamais manipuler sa clé ElevenLabs (« Ne colle jamais ta clé dans le chat ni dans un fichier du
  projet ») : il génère lui-même images et sons à partir des prompts fournis.
- Charger `gout-spynel` avant tout travail de design et noter chacun de ses retours (`note.py ajoute`).

---
**Mise à jour** · 2 décembre 2026
**Personnes** · Spynel Précieux KOUTON (kspynel, « kspynel. »), designer graphique et développeur à
Cotonou, étudiant Epitech, seul décideur. Pas de client : c'est son site personnel, destiné aux clients,
studios et recruteurs.
**État** · Le site en ligne est l'ancienne version multipage sombre à accent lime (dépôt GitHub
`spyder20052/Portfolio_Ux`, projet Vercel `portfolio-ux`). La refonte `landing-2026` (101 commits, jamais
poussée) est abandonnée mais conservée. Le nouveau hero Lo-Fi existe en démo locale, non commitée. Les
compétences `ajout-portfolio` et `gout-spynel` ont été créées le 19 et le 20 novembre pour alimenter ce
portfolio et retenir ses goûts. Les films de présentation de Vintage, Curious. et Mr Crispy sont livrés.

## Reprendre en deux minutes

1. **Lire « À lire en premier »** (plan-séquence, 20/12 au soir), puis la bible `research_notes/da-3d/sequence/DESIGN.md` et les captures `research_notes/da-3d/sequence/captures/t1-*`. L'îlot et la maison en coupe sont refusés : ne plus s'en servir comme base.
2. **Lancer la démo** : `npm --prefix design-demos/studio-3d run dev -- --port 5191 --strictPort`, puis ouvrir http://localhost:5191/sequence.html (`?calme` force le mouvement réduit, `?ton=agx&expo=1.2` compare le rendu).
3. **Avant d'annoncer quoi que ce soit** (depuis `design-demos/studio-3d`) :
   - `npx vite build --config outils/vite.sequence.config.mjs`, puis preview sur 5197 (`npx vite preview --config outils/vite.sequence.config.mjs --host 0.0.0.0 --port 5197 --strictPort`) ;
   - `node outils/captures-sequence.mjs <préfixe>` ;
   - `LH_DOSSIER=sequence/lighthouse sh outils/lighthouse.sh <préfixe> 3 http://localhost:5197/sequence.html` ;
   - `node outils/film-sequence.mjs <sortie.webm> http://localhost:5197/sequence.html 1600 900`.
4. **Ce qu'il attend** : un tableau à la fois, entier, montré en film avant le suivant ; chaque image composée comme une illustration.
5. **À la fin de chaque échange** : mettre à jour ce rapport (en-tête, problèmes, étapes, journal daté), lancer `~/Passation/outils/sync.sh`, noter ses retours avec `gout-spynel/scripts/note.py`.
6. **Travailler avec Spynel** :
   - Il veut être « impressionné ». Une critique de banalité demande plus de raffinement et de densité, pas un plan ni une idée de plus.
   - Il juge sur captures et sur films, et refuse ce qui rame : mesurer la fluidité, et tester sur son téléphone (preview `--host`, `?mesure`).
   - Quand il refuse, il apporte souvent une référence : la suivre de près.
   - Il tutoie, écrit vite et sans accents. On lui répond en français, court, avec ce qu'il doit voir.
   - Il trouve la démarche lente quand il ne voit rien bouger : livrer un résultat visible à chaque échange.

### Où on en est, en termes simples

- Le site en ligne est l'ancien portfolio ; il n'a pas changé depuis juin 2026 (hypothèse, voir plus bas).
- Une grande refonte a été construite de septembre à novembre, puis abandonnée par Spynel le 20 novembre.
- On repart du site en ligne, section par section, en commençant par un nouveau hero de nuit en pixels.
- Ce hero existe en maquette sur l'ordinateur ; Spynel doit choisir comment l'enrichir.
- Rien de neuf n'est en ligne.

## Projet et critères de réussite

- **But.** Le portfolio personnel de Spynel : montrer ses réalisations (identités, affiches, interfaces,
  sites) et convertir vers le contact.
- **Ce qu'il attend.** Une expérience complète et scénarisée, pas une mise en page : chaque section doit
  avoir son protagoniste, son scénario, son contact et sa fin (règle du 19 septembre 2026). Fluide,
  original, jamais « gabarit ».
- **Contraintes globales.** Seuils de qualité web de `~/.claude/CLAUDE.md` (Lighthouse ≥ 90 en
  performance, 100 en accessibilité, ≥ 95 en SEO et bonnes pratiques) ; captures desktop, 390 px,
  clavier, mouvement réduit avant toute annonce ; aucune trace d'IA.
- **Rôle d'accueil des autres projets.** Chaque projet terminé ailleurs sur la machine peut y être ajouté
  par la compétence `ajout-portfolio` (voir plus bas).

## Emplacements, accès et environnements

| Élément | Valeur |
|---|---|
| Dossier local | `~/TEK3/Project/Portfolio` |
| Dépôt | `https://github.com/spyder20052/Portfolio_Ux` (remote `origin`) |
| Branches locales | `landing-2026` (courante, refonte abandonnée, 101 commits d'avance sur `main`, jamais poussée), `main` (`e8ed28f`, 19 août 2026), `prod` (`6e7c6da`, 15 juin 2026), `preview` (15 juin), `redesign-2026` (12 juin) |
| Branches distantes | `origin/main` = `6e7c6da` (même commit que `prod`), `origin/preview`, `origin/redesign-2026` |
| Écart `main` / `origin/main` | `main` a **7 commits non poussés** (du 19 août : « Make hero work-led… », etc.) |
| Stash | `stash@{0}` : « refonte 3D abandonnee (Barba + Three.js + refonte sections) », du 19 août |
| Hébergement | Vercel, projet `portfolio-ux` (`.vercel/project.json`) ; `VERCEL_OIDC_TOKEN` dans `.env.local` |
| Site en ligne | `https://spynelkouton.me` répond 200, titre « Spynel KOUTON — Designer & Développeur » (observé le 26 novembre 2026). Le domaine figure aussi dans `api/visit.mjs`. |
| Piège d'URL | `https://portfolio-ux.vercel.app` répond 200 mais sert le CV d'une autre personne (observé le 26 novembre) : ce n'est **pas** le site de Spynel. `kspynel.vercel.app` et `portfolio-ux-spyder20052.vercel.app` répondent 404. |
| Statistiques de visite | `api/visit.mjs` (non suivi) + `tools/stats.mjs` (`npm run stats`) ; base Redis Upstash « curious-stats » partagée avec Curious., clés préfixées `portfolio:` ; jetons dans `.env.stats` (non suivi) |
| Serveur local | refonte : port **5190** (5180 pris par un autre projet) ; version `main` comparée sur 5193 dans un worktree temporaire ; démo Lo-Fi : double-clic, ou `python3 -m http.server 5194` dans `design-demos/hero-nuit/demo` |
| Playwright | `/usr/bin/python3` (le Python de Homebrew ne l'a pas) |
| Compétences liées | `~/.claude/skills/ajout-portfolio/` (et `references/portfolio.md`, périmé), `~/.claude/skills/gout-spynel/` (`profil.md`, `journal.md`, `scripts/note.py`) |
| Registre portfolio | `~/.claude/portfolio-registre.json` |

## Pile technique et architecture

- **Version en ligne (`main` / `prod`).** Site multipage sombre, accent lime `#c8f135`, Vite, avec
  `pages/`, `src/`, `css/`, `js/` ; `vercel.json` en `cleanUrls` avec réécriture vers `.html`.
  Dépendances : GSAP, Lenis, Alpine, Spline, React, framer-motion, Tailwind 4 (`package.json`).
  Une ancienne documentation (`portfolio_documentation.md`, mars 2026) décrit une v4 en Playfair Display
  et Inter, avec Formspree pour le contact.
- **Refonte abandonnée (`landing-2026`).** Page unique en HTML, CSS et JS natifs en modules ES ;
  `css/tokens.css` comme contrat de DA ; une feuille et un module par section (`js/sections/*.js`,
  `css/sections/*.css`) ; ruban 3D de 18 réalisations, fiches générées par `design-demos/fiches.py`,
  sondes Playwright `design-demos/verifie-*.py`. Construction : `node ./node_modules/vite/bin/vite.js build`
  (jamais `npx vite`, qui prend une version hors projet).
- **Démo du hero Lo-Fi (`design-demos/hero-nuit/`).** JS natif, calques DOM en parallaxe (`data-p`
  profondeur, `data-s` facteur de défilement), scène à 1914 × 822, horizon à 0,672. Calques réduits à
  760 px et tramés (Bayer 4 × 4, palette de 22 bleus et 12 ors), `image-rendering: pixelated`, grain,
  lignes, vignette. Police « Nuit » construite avec fontTools sur une grille 5 × 7 (`outils/police.py`),
  toujours en multiples de 20 px pour rester nette ; nom en pixels qui se « charge » depuis l'horizon ;
  textes aux bords comme l'affichage d'une cassette ; en portrait, SPY / NEL sur deux lignes.
- **Films de présentation.** `design-demos/films/` (outils partagés dans `outils/`, méthode dans
  `LISEZ-MOI.md`) ; rushes, assets et rendus ignorés par git.

## Commandes utiles

**Monde 3D (`design-demos/studio-3d`, depuis `~/TEK3/Project/Portfolio`) :**

```sh
npm --prefix design-demos/studio-3d install
npm --prefix design-demos/studio-3d run dev -- --port 5191 --strictPort      # dev : /ilot.html, /voir.html?m=perso-web
cd design-demos/studio-3d
npx vite build --config outils/vite.ilot.config.mjs                         # production → dist/ilot (ignoré par git)
rm -f dist/ilot/monde/perso-anime.glb dist/ilot/monde/zz-*                   # fichiers inutiles copiés depuis public/
npx vite preview --config outils/vite.ilot.config.mjs --host 0.0.0.0 --port 5195 --strictPort   # téléphone : http://<IP du Mac>:5195/ilot.html?mesure
node outils/captures.mjs ilot-v13-xxx                                       # 5 captures → research_notes/da-3d/experience/
sh outils/lighthouse.sh ilot-v13-xxx 3                                      # 3 mobiles + 2 ordinateur, résumé
node outils/film.mjs 0.15 20000 film.webm                                   # film à vitesse réelle du canevas
node outils/compare-modeles.mjs /tmp/cmp perso-web zz-avant-perso           # gros plans avant/après (dev sur 5191)
blender -b blender/hy3d/blend/zem.blend --python-exit-code 1 -P blender/reduit.py -- /tmp/zem-web.glb faces=14000
python3 -I blender/resserre.py /tmp/zem-web.glb public/monde/zem-web.glb 60
```

Blender 5.3 : `/opt/homebrew/bin/blender`. Chrome pour les scripts : `/Applications/Google Chrome.app`. `puppeteer-core` vient du `node_modules` racine du portfolio.

**Portfolio en ligne et anciennes démos :**

Depuis `~/TEK3/Project/Portfolio` :

```sh
npm install
node ./node_modules/vite/bin/vite.js --port 5190         # refonte, port 5190
node ./node_modules/vite/bin/vite.js build
npm run stats                                            # statistiques de visite (lecture locale)
cd design-demos/hero-nuit/demo && python3 -m http.server 5194   # démo Lo-Fi, pour Lighthouse
python3 design-demos/hero-nuit/outils/police.py          # régénère la police Nuit et ses copies
python3 ~/.claude/skills/gout-spynel/scripts/note.py recents 15
```

Le 23 novembre, un serveur lancé en arrière-plan avait disparu (« ERR_CONNECTION_REFUSED ») : la démo a
été rendue ouvrable sans serveur pour cette raison.

## Direction artistique et contenus

- **Historique des DA.** « Index vivant » validée le 22 août 2026 (`direction-approved.md`) ; proposition
  D « Recto Verso » inspirée de tonemaki.com le 4 septembre, non validée (`design-demos/recto-verso.html`) ;
  le 17 septembre, trois rejets (terminal vert, éventail de cartes, « le code devient image ») puis
  « la forme des idées » retenue : phrase centrée en Instrument Serif, réalisations sur deux courbes,
  papier `#F2F2EF` et encre `#0E0E0F`, toute la couleur venant des visuels (`DA-BRIEF.md`). Abandonnée
  le 20 novembre.
- **DA en cours (21 au 23 novembre).** Référence fournie par Spynel : un fond d'écran « No Internet »
  (nuit bleue, herbe dorée, pixel blanc). Le dino de Chrome et l'illustration du van ne lui appartiennent
  pas : d'où un décor et une lampe tempête originaux. Successivement : « Hors ligne » (« Pas de réseau »,
  refusé : parallaxe trop faible, pas assez identitaire), « Ton nom dans le ciel » (constellation de
  pixels ; « La parralax et le decor son bon mais je n'aime rien d'autre »), puis « Le mur » en Lo-Fi
  complet. Il génère les images lui-même à partir des prompts de `PROMPTS.md`.
- **Retours de goût propres au portfolio** (mémoire du projet et `gout-spynel`) : pas de décor
  procédural ni de pile d'effets ; pas de personnage sauf demande ; pas de survol sur les cartes ; pas de
  menu « créatif » à la place de la barre ; toutes les images d'une rangée à la même hauteur ; le grain
  sur le fond, jamais sur les visuels ; vidéos de présentation sans commandes ; sons réels (ElevenLabs),
  jamais synthétisés en code ; tailles « toujours trop grosses » : partir petit.

## Plan et décisions

| Étape | État | Action et raison | Preuve pour avancer |
|---|---|---|---|
| Refonte `landing-2026` | abandonnée le 20/11 | jugée finalement pas à son goût | rien à faire ; ne pas supprimer |
| Compétences `ajout-portfolio` et `gout-spynel` | faites (19 et 20/11) | ajouter ses projets, retenir ses goûts | `references/portfolio.md` à réécrire pour `main` |
| Audit de la version en ligne, section par section | proposé le 20/11 | tableau de propositions par section | sa validation, non consignée |
| Hero Lo-Fi en démo | fait, responsive corrigé (23/11) | « on peut faire beaucoup mieux » | son choix entre A, B, C |
| Intégration du hero dans le site | à faire | après choix et validation | captures, Lighthouse, console |
| Autres sections dans la même DA | à faire | idem, une à la fois | proposition validée avant construction |
| Mise en ligne | à faire | `pipeline-vert`, puis vérification en ligne | site servi à jour |

## Décisions prises et pourquoi

- **Partir de la production, pas de `landing-2026`** (20 novembre) : décision de Spynel.
- **Personnage et décor originaux** (21 novembre) : la référence « No Internet » utilise le dino de
  Chrome et l'illustration d'un artiste ; ils ne sont pas à lui.
- **Margouillat retiré, DA full Lo-Fi** (22 novembre) : « Retire le lezard. Alolons sur une DA full
  Lo-Fi, j'aime trop ce style ».
- **Police sur mesure et textes plus petits** (22 novembre) : demande explicite.
- **Un changement, un commit** (23 septembre) : un lot de quatre changements dans un seul commit avait
  forcé deux retours en arrière à l'aveugle.
- **Films** : un film par réalisation, muet, dans la DA du projet, un format par écran (5 octobre) ;
  Mr Crispy en 16:9 seulement (5 octobre au soir).
- **Pas de musique sous droits** (Tiakola) dans les films : pas de droits.

## Actions effectuées et résultats

| Action | Résultat |
|---|---|
| Refonte `landing-2026` (septembre à 19 novembre) | hero sur courbes, ruban 3D, fiches, panneau du bas ; Lighthouse sur le build le 19/11 : desktop 98/100/100/100, mobile performance 70 ; abandonnée le 20/11 |
| Critique Impeccable du 10 octobre | 24/36 ; instantané `.impeccable/critique/2026-10-09T23-06-07Z__index-html.md` (non suivi) |
| Film Vintage (5 octobre) | « Et recommencez. », 32 s, quatre formats ; voix off (prise ElevenLabs « Clémence - Advertising ») ; son v03 refusé, v04 refusé pour ses coupes, v05 livré (`design-demos/films/vintage/out/livraison/vintage_v05_<format>.mp4`), avis non consigné |
| Film Curious. (5 octobre) | « Just mix it. », 31,2 s, quatre formats, v02 nette ; avis non consigné |
| Film Mr Crispy (5–6 octobre) | « Le menu tourne », 30 s, 16:9 seul, sources tirées du fichier Figma |
| Compétence `ajout-portfolio` (19 novembre) | registre `~/.claude/portfolio-registre.json` : SIG FAS « jamais » (23/11), Template communes « plus tard » (24/11) |
| Compétence `gout-spynel` (20 novembre) | profil tiré de 198 mémoires sur 30 projets, crochet de détection des retours dans `~/.claude/settings.json`, ligne dans `~/.claude/CLAUDE.md` |
| Hero nuit : prompts, calques, sprites, démos (21–23 novembre) | démo Lo-Fi ; 4 défauts corrigés sur 14 formats le 23/11 (« SPYNFL », lampe sur le nom à 1024 px, NEL noyé, textes du bas illisibles) |

## Projet ajouté le 2 décembre 2026 · Haute Bande

Sur la demande de Spynel (« Oui, intègre et mets en ligne »), la version fictive du site Voyage (marque
Haute Bande · Andes 2027, https://haute-bande-andes.vercel.app) a été ajoutée **à la production actuelle**
(ancienne version multipage, `projects.js`), pas à `landing-2026` : entrée `haute-bande` en 5ᵉ position de
`projects.js`, 5ᵉ de la vitrine `order` d'`app.js` (`/visuals/showcase/haute-bande.webp`, page entière
1400 × 8750), images dans `public/assets/projects/haute-bande/`, dimensions ajoutées à `imgdims.js`
(aucun générateur dans le dépôt). Travail fait dans un worktree depuis `origin/main`, commit `1dc0c8b`
poussé sur `main`, déploiement Vercel Ready vérifié en ligne. Lighthouse `/projets` avant/après identique
(mobile 88/94/96/92, desktop 91→90/95/100/92 : écarts déjà présents avant). La grille bento de l'accueil
(8 images) n'a pas été touchée.

## Problèmes connus, pièges et blocages

- **Monde 3D non suivi par git** : `design-demos/studio-3d/` et `research_notes/` sont en `??`. Rien n'est sauvegardé ailleurs que sur ce Mac, à part les copies de `~/Passation/projets/` (ce rapport seulement).
- **Quota HY 3D** : 4 générations par jour, épuisé le 20/12. L'heure de remise à zéro n'est pas connue.
- **Build de l'îlot trop lourd sur disque** : `public/` est copié en entier (14 Mo de modèles). Seuls les `*-web.glb`, `lettres.glb`, `polices/lack.woff2` et `son/` servent.
- **Téléphone** : la caméra suit Spynel de près, et le mot « Spynel » n'apparaît en entier que quand il passe devant.

- **Îlot, LCP mobile aberrant (20/12).** Environ une mesure Lighthouse mobile sur trois ou quatre donne 62–65, avec un LCP de 8,2 à 8,9 s, contre 2,1–2,2 s pour les autres.
  - L'élément LCP est `p.nom`, l'ordre des requêtes est identique, et 95 % du temps est un délai de rendu.
  - **Hypothèse de la police écartée** : la Mourier, réduite aux lettres de « Spynel » et intégrée dans la page (3 Ko), donne le même écart, en `swap` comme en `block`. Avec `block`, l'ordinateur passe parfois à 94 (LCP 1,6 s) ; c'est `block` qui est gardé.
  - Cause non trouvée. Le TBT (~390 ms, première image : compilation des matières) maintient le mobile à 88–89, juste sous 90.
- **`spynelkouton.me` ne sert plus le portfolio (observé le 2 décembre 2026)** : page de domaine parqué
  (régie parity.domains, titre vide), serveur nginx sur 203.161.32.252 / 104.219.250.37, hors Vercel ;
  `/projets` y répond 404. Hypothèse : domaine expiré ou DNS repris. À vérifier par Spynel chez son registraire.
  La production Vercel (`main`) est servie par `https://portfolio-ux-omega.vercel.app`.
- Ancien constat (26 nov.) : `spynelkouton.me` servait « Spynel KOUTON — Designer & Développeur ».
  `portfolio-ux.vercel.app` sert le site de quelqu'un d'autre : ne jamais l'annoncer comme le sien.
- **`main` local diverge de `origin/main`** : 7 commits locaux d'août jamais poussés ; `origin/main` a reçu
  `1dc0c8b` (Haute Bande) le 2 décembre. Ne jamais pousser le `main` local sans son accord.
- **Fichiers non suivis à décider** : `api/`, `tools/` (statistiques), `design-demos/films/`,
  `design-demos/hero-nuit/`, `.impeccable/` ; `package.json`, `package-lock.json` et `.gitignore` modifiés.
- **`references/portfolio.md` de `ajout-portfolio` est périmé** (décrit `landing-2026`) : à réécrire quand
  la nouvelle structure sera fixée. Tant que la refonte n'est pas dans `main`, un « oui » à l'ajout d'un
  projet ne vaut pas mise en ligne de la refonte.
- **Lighthouse de la démo Lo-Fi non mesuré.**
- **Pièges front** : 108 pièges consignés dans la mémoire du projet (`pieges-front-portfolio.md`), dont
  jetons CSS disparus qui tuent le focus, `opacity: 0` encore focusable, `overflow: hidden` qui crée un
  conteneur défilable, `design-demos/fiches.py` qui réécrit la `<dialog>`, `sed` de macOS sans `\b`.
- **Journaux absents.** Seule la session du 5 octobre au 23 novembre 2026 a encore un journal ; les
  séances d'août et de septembre sont reconstituées par la mémoire du projet, git et `DA-BRIEF.md`.

## Prochaines étapes

**Plan-séquence, à partir du 20/12 au soir :**

1. Recueillir son avis sur le tableau 1 (film, captures) et corriger.
2. Tableau 2 « Le guidon » : un téléphone fixé au guidon du zém, en gros plan, une de ses vraies interfaces qui défile ; la caméra y arrive depuis la fin du tableau 1 (`CLES[1]`). Cuire le sol des tableaux suivants dans le même script ou un voisin, et les relier dans une seule courbe de caméra.
3. Puis tableaux 3 (mur d'affiches sous le lampadaire qui s'allume), 4 (écran la nuit), 5 (départ en zém, contact).
4. Avant toute mise en ligne : retirer `noindex`, trier `public/`, mentionner « modèles générés par IA », lui demander de commiter.

**Monde 3D, îlot (refusé le 20/12, pour mémoire) :**

1. **Densifier le décor de l'îlot, vite et visiblement.** Plan : `research_notes/da-3d/experience/amenagement/`.
   - Pistes : HY 3D sur un recadrage de toute la rue de sa référence (un modèle de fond d'un bloc) ; pièces 06 à 09 ; planche 3 (maison-atelier, muret, voisines) ; pack CC0 de mobilier urbain si compatible.
   - Tout téléchargement avec son accord.
   - Chaque pièce posée dans `PLAN`, avec son obstacle dans `OBSTACLES` et une réaction au toucher.
   - Montrer un film.
2. **La maison en coupe (suite de l'interface)** : le portail mène à la maison, et l'on passe d'un étage à l'autre au défilement, un étage par section, avec ses vraies réalisations. Confirmer d'abord avec lui que c'est bien « la suite de l'UI ».
3. **Performance mobile** : TBT d'environ 390 ms à la première image (compilation des matières) et LCP aberrant une fois sur 3 ou 4. Objectif : ≥ 90 stable.
4. **Avant toute mise en ligne** :
   - trier `design-demos/studio-3d/public/` (originaux, `perso-anime.glb`, `quartier.blend*` copiés au build) ;
   - retirer le `noindex` ;
   - mentionner « modèles générés par IA » ;
   - lui demander de commiter le travail 3D, aujourd'hui non suivi.

**Anciennes étapes (hero Lo-Fi, suspendues depuis le 19/12) :**

0. Refonte 3D (19/12), direction B retenue : recevoir ses retours sur les étages, les 3 feuilles du
   personnage (choix du style), l'image clé de la maison et l'essai de musique ; figer la DA dans
   `DESIGN.md` ; écrire les prompts des étages, des objets et des planches d'animation ; puis la première
   section (la rue : premier écran, entrée avec ou sans le son, façade qui se décolle, caméra libre)
   mesurée sur téléphone. Les étapes 1 à 3 ci-dessous (hero Lo-Fi) sont suspendues.
1. Obtenir le choix de Spynel entre A, B et C (ou ses mots), le noter avec `note.py ajoute`, puis
   construire la piste dans la démo.
2. Mesurer Lighthouse mobile et desktop sur la démo (serveur sur 5194) et corriger sans retirer d'effet
   sans son accord.
3. Lui faire valider le hero, puis l'intégrer dans la base `main`, et proposer les sections suivantes une
   à une dans la même DA.
4. Clarifier les 7 commits non poussés de `main`, l'URL de production et le sort des fichiers non suivis.
5. Réécrire `~/.claude/skills/ajout-portfolio/references/portfolio.md` pour la nouvelle structure.
6. Projets en file pour le portfolio : LMS Digital Valley (mission validée le 25/11, question posée, sans
   réponse) ; Template communes (« plus tard »).

## Journal

### Novembre 2025 à août 2026 · Versions successives
Premier commit le 27 novembre 2025. V4 documentée en mars 2026 (Playfair Display, Inter, Formspree).
Refonte 2026 et branches `prod` / `preview` en juin. « Index vivant » validée le 22 août ; refonte 3D
(Barba + Three.js) abandonnée et rangée en stash.

### Septembre et octobre 2026 · Refonte `landing-2026`
Proposition Recto Verso (4/09). DA « la forme des idées » (17/09), hero sur courbes, ouverture du cercle
tracé (18/09), ruban 3D (22–23/09), blocs refaits et retirés à plusieurs reprises, fiches en cinq versions
(6/10), critique Impeccable (10/10). Films Vintage, Curious. et Mr Crispy (5–6/10).

### 19 novembre 2026 · Landing directe et compétence d'ajout
Refonte « le plus direct possible » : hero, À propos, ruban sans plongée, panneau du bas, contact.
Compétence `ajout-portfolio` créée.

### 20 novembre 2026 · Abandon de la refonte, compétence de goût
« Finalement je n'aime plus le design » : retour à la production. Compétence `gout-spynel` créée et
branchée sur tous ses projets. Audit de la version en ligne proposé.

### 21 au 23 novembre 2026 · Hero de nuit
Référence « No Internet », direction « Hors ligne », prompts des calques et du margouillat, « Ton nom dans
le ciel », « Le mur », DA full Lo-Fi et police Nuit, responsive corrigé sur 14 formats, trois pistes
proposées.

### 26 novembre 2026 · Rapport de passation
Rapport écrit à partir du dossier, de git, de la mémoire du projet, du journal restant et d'une
vérification des URL en ligne.

### 19 décembre 2026 · Refonte complète en 3D illustrée
Demande d'un portfolio 3D immersif façon Bruno Simon, illustré cartoon ou arcade, avec un personnage 2D
en sprites comme guide. Recherche faite (sites primés, Pinterest connecté, outils gratuits d'assets 3D et
de sprites, budgets de performance). Planche des trois mondes créée : https://claude.ai/artifact/7dGHs5tXmHkyyKMBAeKoAp.
Choix attendu.
Dans la journée, Spynel écarte la conduite (« Un simple scroll est suffisant ») et retient B, la coupe,
avec le personnage en sprites et un sound design ElevenLabs complet. Dossier de conception créé :
https://claude.ai/artifact/GaA7jVF7gkhweHDeYmiyrG (étages, transitions, caméra, personnage, son, prompts).
Vérifié : mise en page sans débordement à 390 px dans l'aperçu local (les images ne s'y chargent pas,
elles sont servies dans la page). Attendu : ses retours et les images générées.
Il valide l'ordre des étages et la répartition des projets (« Oui, je génère ») et lance la génération
des 3 feuilles du personnage, de l'image clé et de l'essai de musique. Attendu : ces résultats.
Première feuille du personnage reçue et aimée (« J'aime bien ceci ») : matière feutre et papier épais
mat, volumes cartoon arrondis (`research_notes/da-3d/studio/genere/perso-feuille-v1.webp`). Écarts relevés
avec sa photo : coupe afro au lieu de cheveux très courts, peau plus claire, monture épaisse, air d'enfant,
expression « concentré » qui paraît fâchée. Prompts de correction et de pose neutre écrits dans
`genere/prompts-perso-v2.md`. Piste proposée : vu le rendu en volume, modèle 3D tiré de la pose neutre
(Meshy ou TRELLIS.2), squelette et animations Mixamo, rendu en planches de sprites dans Blender, visages
en textures interchangeables. Le découpage en pièces 2D est gardé en repli.
Image clé de la maison refusée (« c'est vilain », il y a mieux sur Pinterest) : vue de face à plat,
saturée, encombrée, rendu plastique (`studio/maisons/maison-v1.webp`). Nouvelle recherche Pinterest : 17
références en trois familles, ajoutées en tête du dossier (Argile douce recommandée pour aller avec le
personnage en feutre, Maquette de nuit, Coupe dessinée). Attendu : sa famille ou ses numéros, puis le
nouveau prompt avec ses références jointes.
Musique validée (« c'est bon ») : `studio/genere/musique-v1.mp3`, 48 s, soit 16 mesures exactes à 80 BPM,
-14 LUFS ; raccord de boucle pas encore écouté. Il autorise la génération des sons par le connecteur
ElevenLabs de la session (aucune clé manipulée) : trois bruitages d'essai lancés dans le flux
« Portfolio · bruitages d'essai » (façade qui se décolle, presse, papier du personnage), 4 variantes
chacun, 96 crédits. Attendu : son avis avant la série complète.
Il recadre : être connecté ne veut pas dire tout dépenser, toujours le meilleur résultat au plus petit
coût (règle en mémoire : 1 variante par essai, estimation avant une série). Il demande à être guidé étape
par étape. Prompt de la maison en argile douce écrit (`studio/genere/prompt-maison-v2-argile.md`), en
attendant qu'il confirme la famille.
Personnage : il garde la première feuille (« On garde celui-ci, c'est plus attachant ») malgré les écarts
avec sa photo ; la correction est abandonnée. Pose neutre générée et reçue
(`studio/genere/perso-pose-neutre-v1.jpg`, 1024 px, face, bras écartés) : bonne base pour l'image vers 3D.
Il propose d'envoyer aussi ce qu'il a généré en 3D. Attendu : le fichier 3D.
Maison en argile reçue (`studio/genere/maison-v2-argile.jpg`), présentée comme la base retenue (pas de
validation explicite). Il demande : chaque étage modélisé à part avec le maximum de détails, même futiles ;
la maison entourée d'autres maisons ; ma proposition pour l'immersion. Proposé : l'îlot en maquette posé sur
un socle (voisins fermés et plus simples, rue animée), le défilement qui fait passer le jour à la nuit, le
détail concentré sur l'étage visité (les autres simplifiés), une vingtaine de micro-détails par étage qui
racontent sa vie et réagissent au toucher, et une fin où la caméra recule et révèle que le quartier est une
maquette posée sur sa table à dessin du 1er étage. Prompt du quartier écrit (`studio/genere/prompt-quartier-v1.md`).
Attendu : son avis sur ces propositions, l'image du quartier, le fichier 3D du personnage.
Guide TRELLIS.2 (Hugging Face, gratuit, MIT) donné pour le modèle 3D du personnage : détourage par le
Finder, résolution 1536, texture 2048, fichier attendu `studio/genere/perso-3d-v1.glb`.
Quartier généré puis refusé (`studio/genere/quartier-v1-refuse.webp`) : « trop Afrique », « pas développé »,
« pas très professionnel » ; il veut plus beau, plus chic, sans en faire trop ni sortir du contexte.
Les marqueurs de précarité (tôle, citerne, fils, caniveau, chaise en plastique) sont bannis. Quatre références
d'architecture contemporaine d'Afrique de l'Ouest et des tropiques ajoutées (`studio/maisons/archi-1..4.jpg`)
et prompt du quartier réécrit pour un Cotonou contemporain et soigné (`studio/genere/prompt-quartier-v2.md`) :
maison-atelier d'architecte, claustra réinterprétée en brique, teck, rue pavée, palmiers royaux, flamboyant.
Quartier v2 validé (« C'est bon », `studio/genere/quartier-v2.webp`), mais sa maison est restée à l'ancien
style : elle doit suivre. Prompt de retouche écrit (`studio/genere/prompt-maison-v3-edit.md`) : tout garder,
ne changer que la maison centrale (brique ajourée, teck, menuiseries noires, escalier fin, ascenseur vitré,
intérieurs de designer). Modèle 3D du personnage : quota gratuit TRELLIS.2 dépassé en 1536, relance conseillée
en 1024 (texture 1024), sinon le lendemain ou Meshy (CC BY en gratuit).
Maison retouchée validée (« C'est bon », `studio/genere/quartier-v3-valide.jpg`). DA figée dans
`research_notes/da-3d/studio/DESIGN.md` (matière, palette mesurée, architecture, étages, personnage, caméra,
son, contraintes). Prompt du premier étage en détail écrit (`studio/genere/prompt-etage-rdc.md`, l'imprimerie
avec une vingtaine de micro-détails). Il s'est connecté à Hugging Face ; relance TRELLIS.2 en 1024 attendue.
TRELLIS.2 inutilisable en gratuit : la Space réserve une durée GPU (360 s demandés, `duration=240` dans
app.py) supérieure au maximum d'une tâche ZeroGPU gratuite ; la Space TRELLIS v1 réserve aussi jusqu'à 600 s.
Hunyuan3D en ligne : interface chinoise, connexion par compte chinois, écarté. Piste donnée : Meshy en gratuit
(100 crédits par mois d'après plusieurs sources, licence CC BY 4.0 donc crédit à mettre ; limite de
téléchargement à vérifier), sinon Hugging Face PRO un mois (9 $) pour TRELLIS.2 en 1536, licence MIT.
Meshy : personnage généré (Meshy 7.5, texture 2K, 30 crédits, 1,3 M faces), mais le téléchargement est
réservé au Pro. Conseillé : Meshy Pro à 10 $ le premier mois (promo de Noël), 20 $ ensuite avec
renouvellement automatique, à résilier s'il ne veut qu'un mois ; 1 000 crédits, licence privée. Paiement fait
par lui. Imprimerie reçue (`studio/genere/etage-rdc-v1.jpg`), conforme au prompt. Répartition des objets et
budget de crédits écrits (`studio/objets-3d.md` : 6 objets Meshy pour le RDC, le reste modélisé dans
Blender, affiches = vrais visuels de `public/Projets/`). Prompt de la planche d'objets du RDC écrit
(`studio/genere/prompt-objets-rdc.md`), les cases seront découpées pour Meshy.
Il ne peut pas s'abonner tout de suite. Vérifié dans les codes des Spaces : `tencent/Hunyuan3D-2` réserve
40 à 90 s de GPU, ce qui passe en gratuit, mais n'y produit que la forme (texture désactivée sur la Space).
Retenu : formes par Hunyuan3D-2, matières posées par moi dans Blender (argile et feutre unis, visages en
textures 2D). Guide donné : mode Standard, Remove Background coché, export glb sans simplification.
Sur la Space, l'aperçu affiche {"detail":"Not Found"} : conseillé de vérifier Mesh Statistic puis d'exporter
quand même. Planche d'objets du RDC reçue, conforme (`studio/genere/planche-objets-rdc.jpg`), découpée en
6 images de 1024 px dans `studio/genere/objets-rdc/` (table, casque, cactus, tablier, tote bag, corbeille).
Attendu : les GLB du personnage et des objets.
Hunyuan3D-2 : « pas de GPU libre ». Alternatives vérifiées (Hunyuan3D-2.1, 2mini-Turbo, Stable Fast 3D).
Il a fait le personnage avec Stable Fast 3D (`studio/genere/perso-3d-sf3d.glb`) : « c'est vilain » (sombre,
sans visage), gardé pour plus tard ; il prendra Meshy ensuite. Il veut voir des visuels tout de suite.
**Première démo construite** : `design-demos/studio-3d/` (vite + three.js, WebGL2 pour l'instant ; lancer
`npm --prefix design-demos/studio-3d run dev` ou la config `studio-3d` de `.claude/launch.json`, port 5191).
Principe 2,5D : ses images générées (quartier v3, imprimerie) mises en relief par une carte de profondeur
(Depth Anything V2 en local, `outils/profondeur.mjs`), personnage = pose neutre détourée (BiRefNet lite,
`outils/detoure.mjs`). Entrée avec ou sans son (musique en boucle sans coupure, Web Audio), défilement :
rue, plongée vers le RDC, iris qui s'ouvre sur l'imprimerie, le personnage entre par la porte vitrée et saute
au clic ; lumière qui se réchauffe avec le défilement ; navigation Rue / RDC au clavier ; mouvement réduit =
fondu (forçable avec `?reduit`). Vérifié : captures desktop, 390 px, clavier, mouvement réduit, console vide ;
Lighthouse build mobile 92 / desktop 100, accessibilité et bonnes pratiques 100, SEO 58 dû au `noindex` voulu
de la démo ; 400 Ko au total, 135 Ko de JS gzip. Planche : `design-demos/studio-3d/captures/demo-v1-etapes.jpg`.
Limites connues : la plongée agrandit l'image du quartier (flou passager) ; le RDC du quartier et l'imprimerie
ne sont pas la même pièce ; sur téléphone les scènes sont petites. Prompts écrits pour la suite :
`prompt-perso-poses.md` (6 poses) et `prompt-etage-1.md` (atelier des marques).
**Démo 2,5D refusée** : « très mal fait, on ne se sent pas du tout dans le monde 3D comme le site de Bruno ».
Leçon : une image mise en relief ne remplace pas une vraie scène 3D. Proposé : (1) essai gratuit de World Labs
Marble (image → monde 3D navigable, export payant à partir d'environ 20 $/mois, usage commercial au palier Pro,
à vérifier sur leur page) ; (2) la voie de Bruno Simon : vraies pièces modélisées dans Blender, objets Meshy,
lumière cuite, three.js. En attente de son choix.
Retour sur l'habillage : typo et disposition refusées (Instrument Serif/Sans, nom en bas, cartes de texte) ; il
veut son nom qui passe un peu derrière la maison, une police créative, plus d'illustrations, un site facile à
parcourir, un habillage adapté au décor de chaque partie et à chaque écran. Livré : planche
`design-demos/studio-3d/habillage.html?d=a|b|c` (maquette détourée, nom calé sur les bords de la tour,
navigation = panneau de l'ascenseur), trois directions : A Ouroboros (argile), B Telma (enseigne peinte),
C Mourier (claustra) ; texte en Lack. Vérifié desktop 1440 et 390 px sans débordement. Proposition d'habillage
étage par étage : `research_notes/da-3d/studio/habillage.md`. En attente de son choix de direction.
Il a choisi **C (claustra, Mourier)** ; refusé le texte « J'ai bâti une maison… » (générique, sans lien avec son
travail) et la version téléphone. Livré `habillage.html` v2 : textes tirés de son portfolio actuel, barre
simple, projets récents, boutons d'étage par métier (chiffres en Lack), téléphone composé à part. Vérifié 1440 et
390 px sans débordement, clavier, console vide. Planche : `design-demos/studio-3d/captures/habillage-entree-claustra-v2.jpg`.
Entrée v2 validée (« Oui, on continue »). **Rez-de-chaussée habillé** : `design-demos/studio-3d/etage-rdc.html`.
L'imprimerie détourée (masque tiré de la profondeur, `public/img/rdc-detoure.webp` et sa version 720), le mot
« Affiches » en Mourier derrière la pièce (c'est le titre de la page), ses 8 vraies affiches (BDE 2026, Halloween
2024, copiées de `public/assets/projects/visual-3` et `experiments-1`, vignettes dans `public/affiches/fil/`)
pendues à un fil qui se balance ; un clic ouvre l'affiche avec un cartel d'une ligne (← → ×, Échap, flèches).
Spynel a demandé en cours de route des interfaces **épurées, qui vont droit au but, sans textes dans tous les
sens** : paragraphe, consigne et fiche détaillée retirés. Mesuré (serveur statique) : mobile 98 / a11y 100 /
bonnes pratiques 100 / SEO 63 (noindex voulu), LCP 2,4 s, 315 Ko ; ordinateur 100, LCP 0,5 s. Vérifié 1440 et
390 px sans débordement, clavier (ouverture, flèches, Échap, retour du focus), console vide ; mouvement réduit
coupé en CSS, non capturé. Planche : `design-demos/studio-3d/captures/rdc-epure-v1.jpg`. À décider : appliquer la
même passe d'épure à l'entrée (texte de présentation et ligne « Récemment »).
**Refusé dans la foulée** : « On perd l'effet immersif des différents étages. Il y a même plus de scroll. Alors
que c'est le fondement même de ma vision. » Les pages séparées (`habillage.html`, `etage-rdc.html`) sont
abandonnées comme parcours. **Refait en une seule page : `design-demos/studio-3d/parcours.html`.** Le scroll
pilote la caméra (transformations CSS sur l'image de la maison en coupe) : la rue avec le nom derrière la
maison ; la plongée dans le rez-de-chaussée, où l'imprimerie détaillée sort du plancher et les affiches
descendent sur le fil ; puis un monte-charge (léger recul pendant la montée) jusqu'à l'atelier des marques
(4 identités épinglées), la salle des écrans (4 sites dans leur écran), la salle de projection (3 films, lecture
dans la vue) et le toit (carte postale de contact). À chaque arrêt, un voile de papier éteint le reste de la
maison et la lumière se pose sur l'étage. L'ascenseur suit l'étage, y emmène en défilant et donne le focus aux
travaux à l'arrivée. Mouvement réduit (`?reduit`) : fondus d'un étage à l'autre. Les images d'un étage se
chargent à son approche ou au repos. Mesuré : mobile 99 / a11y 100 / BP 100, LCP 2,3 s ; ordinateur 100, LCP
0,5 s ; 679 Ko en tout après chargement complet. Vérifié 1440 et 390 sans débordement, clavier, console vide.
Vidéos : `design-demos/studio-3d/captures/parcours-ordi-v1.mp4` et `parcours-tel-v1.mp4`. Limites : les étages
1 à 3 et le toit n'ont pas d'image détaillée (on y reste dans la maison, un peu floue au zoom) ; dès que
`etage-1-v1.jpg` existe, le 1er étage aura la même plongée que l'imprimerie.

### 19 décembre 2026, soir · Ouverture 3D temps réel, refusée
Parcours complet écrit ; quartier modélisé par script Blender et rendu dans three.js (îlot, onde
d'ouverture, vent, lettres, portail). Refusé : « trop vilain, pas moderne, mort sans vie ». Décision en
attente sur la source des modèles (générateur 3D ou bibliothèques CC0).

### 20 décembre 2026 · Comment est fait bruno-simon.com (lu dans son code)
Question de Spynel : comment ce site est fait, et peut-on atteindre ce visuel. **Observé** dans le dépôt
public `github.com/brunosimon/folio-2025` (licence MIT, créé le 12/10/2024, environ 10 000 lignes de JS) :
même socle que nous (three.js 0.187, Vite), rendu WebGPU avec shaders TSL, physique Rapier, Howler pour le
son, gltf-transform, textures KTX, réglages en direct avec Tweakpane. Tout le monde est modélisé à la main
dans un seul fichier Blender. Les couleurs viennent d'une petite texture palette commune, avec des dégradés
et des émissifs faits main. Le sol est peint dans des cartes EXR (herbe, eau, mobilier). Le monde vit grâce
au vent, à la météo, au cycle jour/nuit, aux saisons, au feuillage instancié, aux traces, à 88 sons et à
une boucle de jeu en couches. **Hypothèse** : environ un an de travail à temps plein pour un expert.
Conclusion donnée à Spynel : la technique est à notre portée ; ce qui manque, c'est la modélisation faite
à la main dans un style unique, la discipline de palette et des mois de réglages. Proposé : une
« tranche verticale » d'un seul îlot au niveau visé avant d'étendre.

### 20 décembre 2026 · Tranche verticale acceptée, tri des modèles libres
Spynel : « Oui, un îlot ». **Observé** : Quaternius publie en CC0 des packs cohérents, dont Universal
Animation Library (Standard, 15 Mo, 45 animations gratuites, rig humanoïde qu'on peut reporter sur un
autre squelette) et Stylized Nature MegaKit (Standard, 99 Mo, nature tempérée style Ghibli, sans palmier
vu). Les modèles isolés de Poly Pizza (poules, oiseau, palmier, moto, femme animée, de 47 Ko à 1,3 Mo)
viennent d'auteurs et de styles différents ; assemblés, ils donneraient un patchwork. La moto est un
chopper, pas un zém. Aperçu : `research_notes/da-3d/experience/modeles-libres-isoles.jpg`.
Conclusion : les pièces qui portent l'identité (maison, zém, son personnage, poules, palmier,
flamboyant) doivent sortir d'un seul générateur, avec une seule consigne de style, puis être harmonisées
dans Blender (palette commune, simplification, squelette). Les animations Quaternius peuvent servir de
base. Rien n'a été téléchargé ; on attend son accord et son choix de générateur (Meshy payant, ou le site
Hunyuan 3D avec quelques générations gratuites par jour, de 5 à 20 selon les sources).

### 20 décembre 2026 · Générateur choisi : HY 3D gratuit
Spynel : « Hunyuan gratuit ». Le site officiel est maintenant https://hy3d.tencent.ai (HY 3D Global). Il
demande un compte et propose la génération, la retopologie et la peinture de texture. Conditions lues
(version du 6/2/2026) : droits sur les modèles générés cédés à l'utilisateur (6.3) ; obligation d'indiquer
« généré par IA » en cas de publication (6.6) ; marques d'IA possibles (6.7). Fiche des pièces de l'îlot,
ordre de priorité et consignes des deux planches d'images : `research_notes/da-3d/experience/ilot-pieces.md`.
Le personnage peut partir tout de suite (`perso-pose-neutre-v1.jpg`). En attente : que Spynel se connecte
au site dans le navigateur intégré et génère les deux planches avec son outil d'images habituel.

### 20 décembre 2026 · Premier modèle HY 3D : le personnage
Spynel s'est connecté. **Observé** : le quota gratuit affiché est de **4 générations par jour** (pas 20),
et un seul modèle est proposé (3DGeneration-V3.1). Le personnage a été généré depuis
`perso-pose-neutre-v1.jpg`, avec texture PBR, en 500 000 faces et 297 800 sommets, en environ 3 minutes.
Il est très fidèle (lunettes, cheveux, chemise aux manches roulées, baskets), avec bras et jambes bien
séparés, donc on peut lui poser un squelette. Captures dans `research_notes/da-3d/experience/hy3d/`.
Prévu : alléger le maillage dans Blender (environ 20 000 faces, texture recuite) plutôt que d'utiliser la
retopologie du site, pour garder le quota pour les objets. Le GLB n'est pas encore téléchargé : on attend
l'accord de Spynel.

### 20 décembre 2026 · Personnage allégé pour le temps réel
GLB brut téléchargé avec l'accord de Spynel (49,5 Mo, 500 000 triangles, textures 4096) et rangé dans
`design-demos/studio-3d/blender/hy3d/perso-v1-brut.glb`. Script `blender/allege.py` : simplification, mise
à l'échelle (1,75 m, pieds au sol), matière mate, export Draco + WebP. **Résultat retenu** :
`public/monde/perso.glb`, 50 000 triangles, 919 Ko, textures d'origine réduites à 1024.
**Pièges trouvés** : sous ~50 000 triangles, la simplification casse les coutures de texture et laisse des
taches sombres ; la cuisson depuis l'original n'y change rien (rayons qui touchent les lunettes) ; et
l'acné d'ombre apparaît sur un maillage simplifié, il faut `shadow.bias = 0` et `normalBias ≈ 0,02`.
Visionneuse de contrôle : `voir.html?m=perso` (`&fixe`, `&sansrelief`, `&sanscouleur`). Captures :
`research_notes/da-3d/experience/hy3d/perso-v1-temps-reel-*.jpg`. Console vide. Reste : squelette et
animations (bibliothèque Quaternius, 15 Mo, accord à demander), palette d'argile.

### 20 décembre 2026 · Le personnage marche
Bibliothèque Quaternius téléchargée avec l'accord de Spynel (`Universal Animation Library[Standard].zip`,
15,2 Mo, CC0), rangée dans `design-demos/studio-3d/blender/quaternius-ual/`. Script `blender/squelette.py` :
squelette Quaternius (65 os) recalé sur les mesures du personnage, en gardant la direction et le roulis de
chaque os pour que les animations restent justes. Liaison en pose A (bras à 61,7°), avec des poids calculés
sur une copie remaillée puis transférés, et une tête rigide pour éviter que les oreilles suivent les épaules.
Retour en pose T ensuite, déplacements ×0,48, une piste NLA par animation. **Résultat** :
`public/monde/perso-anime.glb`, 2,1 Mo, 18 animations (attente, discussion, marche, marche posée, course,
sprint, saut, assise, poussée, ramassage, danse, conduite…). Vérifié dans la visionneuse
(`voir.html?m=perso-anime&anim=Walk_Loop`), console vide. Film de contrôle (EEVEE, 11,5 s) :
`design-demos/studio-3d/captures/perso-anime-v1.mp4`. **À faire** : alléger les animations (doigts,
rééchantillonnage) pour le budget mobile, régler la palette, poser le personnage dans l'îlot.

## Demande initiale

Le brief d'origine du portfolio n'a plus de journal. La demande qui ouvre la phase actuelle (20 novembre
2026) : « Finalement je n'aime plus le design, je veux qu'on parte sur la version en prod actuelle et
qu'on ameliore chaque session avec ce qu'on sait faire aujourd'hui avec tout les projet sur lesquel on a
travailler. » Puis, le 21 novembre : « Pour le hero je veux une belle session immersive style noctune et
paralaxe sans ma photo. Tous le site doit etre adapter dans la DA de la photo que je t'ai envoyé et
immaginé une experience utilisateur complet et entierement developper a partir du personnage et le jeu
"No Internet"... »

Demande de la compétence d'ajout (19 novembre) : « Je veux un skill autonome qui vas intervenir sur
n'importe lequel des projets sur lesquels je travaille sur mon pc. Dès que le projet est terminé ou déjà
utilisable ou déployé, etc… l'agent IA me demande si je veux ajouter ce projet à mon portfolio. Si je
réponds oui il se charge tout seul de l'intégrer complètement à mon portfolio et de pousser en prod. »

## Tenir ce rapport à jour

À la fin de chaque échange qui fait avancer le projet : mettre à jour l'en-tête (date, état),
« À lire en premier », « Reprendre en deux minutes », le plan, les actions, les décisions, les
prochaines étapes, et ajouter une entrée datée au journal. Puis lancer `~/Passation/outils/sync.sh`.

### 20 décembre 2026 · Trois objets de l'îlot en 3D
Spynel a livré ses deux planches (`research_notes/da-3d/studio/genere/planche-ilot-1.png` et `-2.png`) et
découpé lui-même chaque objet en 512 px dans `genere/objets-ilot/` (02 zém à 09 jardinière). Style cohérent
avec le quartier validé. Générés sur HY 3D en 50 000 faces : **zém, palmier, flamboyant** (capture :
`research_notes/da-3d/experience/hy3d/ilot-generations-v1.jpg`). Le zém est fidèle à la planche ; le
flamboyant a une couronne en plateaux, lisible. Quota du jour : 1 génération restante, gardée en réserve.
Téléchargés avec l'accord de Spynel (≈ 31-33 Mo chacun, rangés dans `blender/hy3d/*-v1-brut.glb`), puis
allégés par `allege.py` en mode direct : `public/monde/zem.glb` 819 Ko (1,15 m), `palmier.glb` 751 Ko (6,5 m),
`flamboyant.glb` 866 Ko (5,5 m). Contrôlés dans `voir.html` (cadrage désormais adapté à la taille du modèle),
console vide, pas de taches ; le côté caché du zém est cohérent. Planche :
`research_notes/da-3d/experience/hy3d/ilot-temps-reel-v1.jpg`. Remarque : le vert des palmes sort plus olive
que sur la planche, à reprendre avec la palette commune.

### 20 décembre 2026 · Première scène de l'îlot
Page `design-demos/studio-3d/ilot.html` + `src/ilot.js` (démo, `noindex`, non intégrée au portfolio).
**Contenu** : sol peint au canvas (sable, herbe sèche, ruelle de latérite en S aux bords irréguliers), lumière
de fin d'après-midi, brume qui fond l'horizon, flamboyant + deux palmiers (vent injecté dans le shader, ombres
qui bougent avec), pétales rouges qui tombent du flamboyant et se posent, zém garé au bord de la ruelle.
Spynel se promène en aller-retour (vitesse lue dans l'animation : 0,405 m/s, pieds qui ne glissent pas),
s'arrête devant le zém pour « lui parler », regarde autour de lui aux deux bouts. **Contact** : toucher le sol
l'y envoie (anneau au sol), flèches/ZQSD pour le guider (relatif à la caméra), toucher le zém le fait sauter
sur ses ressorts, toucher un arbre le fait frissonner, toucher Spynel le fait sursauter ; la caméra
l'accompagne sans le coller ; orbite limitée. **Accessibilité** : canvas focalisable avec contour,
`aria-label`, h1 masqué, mouvement réduit = ni vent ni pétales ni promenade (`?calme` pour le forcer).
**Mesures** (M2 Pro, 1440×900, DPR 2) : 120 i/s, médiane 8,3 ms, pire 9,4 ms, 250 000 triangles.
Poids : JS 170 Ko gzip + Draco ≈ 200 Ko + polices 71 Ko + modèles 3,7 Mo (personnage léger
`perso-ilot.glb` 1,2 Mo via `blender/export-perso.py`, 3 animations sans doigts). **Hors budget** (1,5 Mo) :
à réduire par textures 512/KTX2 sur mobile et chargement progressif. Lighthouse non lancé (démo en cours).
Captures : `research_notes/da-3d/experience/ilot-v1-bureau.jpg`, `-390.jpg`, `-clavier-calme.jpg`.
**Pas encore** : son, lampadaire/poule/kiosque/banc/jardinière, palette commune (palmes trop olive),
cadre portrait un peu vide en bas.

### 20 décembre 2026 · Le son de l'îlot
Quatre sons générés avec le connecteur ElevenLabs de la session (flux « Portfolio · îlot · sons »,
`dJeHspccsMede54LyoKM`, une variante chacun, **33 crédits** au total ; l'estimation annonçait 121 pour
22 s d'ambiance, le coût réel est bien plus bas) : ambiance de quartier en fin d'après-midi (16 s, boucle),
un pas sur latérite, klaxon de 125 cm³, feuillage secoué. Traités au ffmpeg (grave coupé sous 150 Hz pour
l'ambiance, silence de tête retiré, volumes égalisés, boucle fondue sur 1 s) et rangés dans
`design-demos/studio-3d/public/son/` (211 Ko + la musique validée 590 Ko). `src/son.js` : rien ne joue ni
ne se charge avant un geste ; bouton « Mettre le son » en haut à droite (aria-pressed, clavier), choix
gardé en `localStorage` et repris au premier geste ; la musique passe **en entier, sans boucle ni coupe**,
l'ambiance s'efface dessous puis remonte, 26 s d'ambiance seule, puis la musique revient ; pas joués quand
un pied se pose (détectés sur l'animation), klaxon au toucher du zém, feuilles au toucher d'un arbre,
placés à gauche/droite selon l'écran, légèrement variés ; onglet caché = son suspendu. **Vérifié** :
chargement après le clic seulement, contexte audio actif, 11 pas en ~6 s de marche, klaxon et feuilles
déclenchés, bouton au clavier, mémoire, 390 px. **Validé à l'oreille par Spynel** (« C'est bon », 20/12) : niveaux gardés tels quels.
**Non vérifié** : l'enchaînement musique → silence → musique sur la durée.
Captures : `research_notes/da-3d/experience/ilot-v2-son-bureau.jpg`, `-390.jpg`.

### 20 décembre 2026 · L'îlot allégé pour le téléphone
Demande : « Oui, allège ». Nouveau script `design-demos/studio-3d/blender/reduit.py` (textures 512 webp,
carte de relief retirée, réduction des faces optionnelle avec relissage, Draco niveau 10, pour le
personnage seulement les 3 animations sans les doigts). Sorties dans `public/monde/` : `perso-web.glb`
382 Ko (18 000 faces), `zem-web.glb` 153 Ko (14 000), `palmier-web.glb` 133 Ko (12 000),
`flamboyant-web.glb` 464 Ko (**50 000 gardées** : à 18 000 puis 32 000 faces les dômes du feuillage
devenaient facettés ; la rondeur vient des faces, pas de la carte de relief, dont le retrait ne se voit
pas). Modèles : 3,6 Mo → 1,13 Mo ; scène ≈ 250 000 → ≈ 100 000 triangles. `?lourd` recharge les
originaux pour comparer. Démarrage découpé : `compileAsync` puis une texture par tâche (la première
image d'un bloc gelait le téléphone simulé 1,75 s).
**Mesuré** (build de production, Lighthouse 12, Chrome sans écran) : poids total **1 475 Kio** (budget
1,5 Mo tenu, les sons ne se chargent qu'au clic) ; mobile Performance **93** (70 avant le découpage),
LCP 2,1 s, TBT 270 ms, CLS 0 ; ordinateur **100**, LCP 0,5 s ; Accessibilité 100 et Bonnes pratiques 100
des deux côtés ; SEO 60, seul critère en échec le `noindex` voulu de la démo (à retirer à l'intégration).
Captures `research_notes/da-3d/experience/ilot-v3-leger-{bureau,390,clavier,calme}`, rapports
`ilot-v3-lighthouse-{mobile,bureau}.json`. Vérifié : marche (vitesse 0,405 m/s inchangée), ressort du
zém, son, console propre. **Non vérifié** : la fluidité sur un vrai téléphone (le GPU simulé n'en dit rien).
Le build copie tout `public/` (27 Mo, dont les originaux) : à trier avant toute mise en ligne.

### 20 décembre 2026 · Essai sur son téléphone, marche pressée, lampadaire lancé
Version de production servie sur le Wi-Fi (`vite preview --host`, port 5195, config dans le scratchpad)
avec `?mesure` (compteur discret : images/s médianes, 95e centile, écran, triangles, puce graphique).
**Déclaré par Spynel** : « 60 i/s, c'est fluide », mais « le personnage est juste trop lent ».
Corrigé : `ALLURE = 1.5` dans `src/ilot.js` (réglable par `?allure=`) multiplie à la fois la vitesse de
l'animation de marche et l'avance, 0,405 → **0,61 m/s** ; glissement du pied posé mesuré à 0,07 m/s
(invisible). Leçon promue dans le profil de goût (vitesse « réelle » trop lente à l'écran, 3e occurrence).
Lampadaire solaire lancé sur HY 3D (planche `objets-ilot/05-lampadaire-solaire.png`, 50k faces) : quota
du jour épuisé.

### 20 décembre 2026 · Le lampadaire solaire dans l'îlot
Téléchargé avec l'accord de Spynel (« Oui, télécharge ») : `blender/hy3d/lampadaire-v1-brut.glb`
(20 Mo). `allege.py` (50k, 4,2 m) → `public/monde/lampadaire.glb` 417 Ko, puis `reduit.py faces=10000`
→ `lampadaire-web.glb` **57 Ko**. Le modèle est centré sur mât + bras : le pied du mât est recalé sur un
pivot (décalage 0,9 m), posé en (3,2 ; −1,8), tourné −1,25 rad pour que le bras se penche au-dessus du
zém garé (1er essai à (−1,4 ; −2,7) : tête perdue dans le flamboyant). Touché, il oscille sur son pied
(ressort 90/3,5, 2,5° max, sans son). Pour repasser sous le budget, flamboyant réexporté en
`qpos=11 qnorm=8` (464 → 387 Ko, aucune différence visible de près ; options ajoutées à `reduit.py`).
**Mesuré** (production, Lighthouse 12) : 1 456 Kio ; mobile 91 (LCP 2,2 s, TBT 330 ms, CLS 0) ;
ordinateur 100 ; Accessibilité et Bonnes pratiques 100 ; SEO 60 (`noindex` voulu). Console propre.
Captures `research_notes/da-3d/experience/ilot-v4-lampadaire-{bureau,390}.jpg`. Quota HY 3D épuisé
pour le 20/12 ; restent à générer : poule et poussins, kiosque, banc, jardinière (planches 06 à 09).

### 20 décembre 2026 · La lumière de fin de journée
Demande : « Oui, la lumière ». Dans `src/ilot.js` :
- **L'heure tourne** (`regleHeure`, période 150 s, aller-retour en cosinus) : fin d'après-midi → crépuscule.
  Trois paliers (h 0 / 0,55 / 1) : soleil #ffcf8f 3,2 → #ffb070 2,7 → #ff9566 2,0, qui descend vers l'ouest
  (ombres longues) ; ciel hémisphérique et fond/brume vers un rose poudré (#efe6da → #ead3cb).
  `?heure=0..1` fige l'heure ; en mouvement réduit elle reste à 0 (lampe éteinte).
  1er essai refusé par moi-même : crépuscule brun terne (ciel lavande, lumière 0,72) et halo de 1,6 m qui
  ressemblait à un second soleil ; corrigé (ciel rose, lumière 0,95, halo 0,75 m).
- **Le lampadaire s'allume** entre h 0,55 et 0,8 : tête trouvée dans le maillage (bout du bras), vitre,
  halo additif et flaque de lumière chaude au sol (5 m), **sans vraie lumière** (coût nul sur téléphone).
- **Palmes moins olive** : dans `venteux`, option `verdir` (feuilles où vert > rouge : ×(0,78 ; 1,04 ; 1,12)),
  tronc intact ; appliquée aux deux palmiers seulement.
**Mesuré** : 1 458 Kio ; Lighthouse mobile 92 / 92 (TBT ≈ 300 ms) sur deux passages, un 3e isolé à 72
(tâche de 1,46 s, probablement la compilation des shaders à froid) ; ordinateur 99 ; console propre.
Planche `research_notes/da-3d/experience/ilot-v5-cours-du-jour.jpg` (h 0, 0,6, 1), capture 390 au crépuscule.
**Non vérifié** : son avis ; le rendu du crépuscule sur son téléphone.

### 20 décembre 2026 · L'îlot reprend vie
Son retour sur la lumière : « La scene est trop morte, il n'y a pas de la vie et tu as retirer toutes les
micro animation realiste, corrige moi ça ». **Constat** : rien n'avait été retiré de l'îlot, mais la
poussière dorée et la caméra qui respire de l'ouverture n'y avaient jamais été reprises, et le vent
était presque invisible (≈ 6 cm en haut d'un flamboyant de 5,5 m). Dans `src/ilot.js` :
- **Vent ×1,7 et rafales** (`rafale(x, t)`) : un front traverse l'îlot d'ouest en est toutes les ≈ 10 s,
  les arbres plient l'un après l'autre ; les pétales (40 téléphone / 90 ordinateur) dansent et glissent
  au sol quand il passe ; toucher le flamboyant en fait tomber une poignée.
- **Poussière dorée** (points additifs, 90 / 180) qui dérive dans le soleil et s'éteint au crépuscule ;
  **papillons de nuit** (12) qui tournent sous la lampe allumée.
- **Ombres de nuages** sur le sol (texture 256 px floue, raccordée, défilant ≈ 0,6 m/s), qui s'effacent
  au coucher.
- **Caméra qui respire** + léger suivi de la souris (ordinateur) ; le rayon du clic part de la caméra
  décalée (`viseDepuis`), le toucher reste juste.
- **Gestes de Spynel** : main posée sur le zém puis il lui parle ; accroupi vers les pétales au bout du
  chemin sous le flamboyant (3 fois sur 4) ; quelques pas de danse à l'autre bout si la musique joue ;
  touché, il se tourne vers toi et tend la main.
- Tout s'arrête en mouvement réduit (poussière cachée, nuages figés, caméra fixe, pas de geste).
**Personnage réexporté** avec 6 animations (+ Interact, Crouch_Idle_Loop, Dance_Loop) : les 40 os des
doigts fondus dans la main (invisibles à cette distance) → 25 os, 357 Ko au lieu de 382 Ko avec 3
animations. Piège évité : sans échantillonnage forcé, l'exporteur retire les pistes constantes et les
bras partent en croix (`reduit.py` garde `keep_anim_armature`).
**Mesuré** (production) : 1 435 Kio ; Lighthouse mobile 91 / 91 (LCP 2,1–2,2 s, TBT 310–330 ms), un 3e
passage isolé à 75 (même écart à froid que la fois d'avant) ; ordinateur 99 ; A11y et BP 100 ; SEO 60
(`noindex` voulu) ; console propre. 60 i/s sur le Mac avec tout actif. Film `ilot-v6-vie.mp4` (30 s,
enregistré depuis le canvas : la capture d'écran sans fenêtre ne donne que 10 i/s et ralentit tout) et
captures `ilot-v6-vie-{bureau,crepuscule,390,clavier,calme}.jpg`.
**Non vérifié** : son avis ; la tenue à 60 i/s sur son téléphone avec la poussière et les nuages.

### 20 décembre 2026 · Le nom dans le sable, et le personnage réparé
- **Nom « Spynel » en Mourier** (`blender/lettres.py` → `public/monde/lettres.glb`, 12 Ko) : écrit comme
  le logo (S capital puis minuscules ; 1er essai en capitales illisible, les capitales Mourier ont un
  autre dessin), encre #2a2421 (l'ivoire se fondait dans le sable), planté devant le chemin
  (x 0,6, z 2,05, échelle 0,74). Touché, il tombe à la renverse en vague depuis la lettre touchée
  (bruit de sable étouffé), reste couché ≈ 2,5 s, se relève d'un ressort ; Spynel qui marche dedans le
  renverse ; Entrée sur le canvas aussi (libellé du canvas mis à jour) ; rien en mouvement réduit.
  Sur téléphone le mot n'est entier que quand Spynel passe devant (caméra qui le suit de près).
  Mesuré avec le nom : 1 448 Kio, mobile 80 (froid) / 91 / 90, ordinateur 100. Film `ilot-v7-nom.mp4`.
- **Retour de Spynel** sur une capture rapprochée : « Le personnage est monstueux, corrige moi ça texture ».
  **Causes trouvées** : (1) la réduction à 18 000 faces cassait les coutures UV (plaques sur le visage,
  taches sur la chemise et les chaussures ; déjà visible à 32 000 faces) ; (2) les pistes des doigts
  étaient retirées depuis le début, donc mains à plat en pose de repos ; (3) texture 1024 réduite à 512.
  **Correction** : `reduit.py` fige dans le maillage la pose détendue des doigts lue dans Idle_Loop
  avant de fondre leurs os dans la main ; le personnage garde ses 50 000 faces et sa texture 1024
  (qualité 74, Draco qpos 11 / qnorm 8) : `perso-web.glb` 582 Ko (au lieu de 357). Avant-après
  `ilot-v8-perso-avant-apres.jpg`.
  **Mesuré** (production) : 1 673 Kio, mobile 90 (LCP 2,1 s, TBT 360 ms), ordinateur 100, A11y et BP 100,
  console propre. **Hors budget** de 1,5 Mo (≈ 1 465 Kio) d'environ 210 Kio : décision attendue de Spynel.

### 20 décembre 2026 · 210 Ko trouvés ailleurs, puis le sol réaménagé en ville moderne

**Poids.** Demande : « Cherche ». Le personnage est resté intact.

Pistes essayées et écartées, preuves dans le scratchpad, gros plans avant/après :
- Retirer les normales et les recalculer dans la page : −204 Ko, mais le réservoir du zém et les dômes du flamboyant se facettent. Les normales de Blender gardent la rondeur du maillage complet.
- Réduire le flamboyant à 24 000 ou 32 000 faces en reprenant ses normales : la texture glisse aux coutures, comme sur le personnage.

Pistes retenues, aucune différence visible en gros plan ni sur les six animations :
- `blender/resserre.py` (+ `avif.mjs`) :
  - textures WebP → AVIF 60 ;
  - 327 pistes d'animation constantes, égales à la pose de repos, retirées (JSON du personnage 100 → 34 Ko) ;
  - Draco de Blender gardé tel quel.
- `blender/reencode.mjs` (gltf-transform 4.5.1, pris dans le cache npx) : Draco réencodé, à garder pour le flamboyant seulement. Sur le personnage, le zém, le palmier et le lampadaire, il les grossit.

Poids des modèles :

| Modèle | Avant | Après |
|---|---|---|
| Personnage | 582 Ko | 450 Ko |
| Flamboyant | 387 Ko | 258 Ko |
| Zém | 153 Ko | 139 Ko |
| Palmier | 133 Ko | 128 Ko |
| Lampadaire | 57 Ko | 53 Ko |

Option ajoutée à `reduit.py` : `qtex=`.

**Mesuré** (production, Lighthouse 12) :
- 1 673 → **1 389 Kio** ;
- ordinateur 100 ;
- mobile 62 (à froid), puis 88 et 89 ;
- console propre.

Rapports : `ilot-v9-lighthouse-*.json`.

**Sol.** Demande de Spynel, avec sa référence de maison en coupe : « on a bien dit que le décor devrait être moderne, améliore moi l'aménagement ».

`peintSol` repeint le sol :
- dalles de béton clair de 2 m ;
- venelle de 2,3 m en pavés autobloquants à chevrons, gris chaud, bordures crème de 0,2 m avec un filet d'ombre ;
- un massif de gazon taillé sous le nom ;
- trois fosses d'arbres plantées.

La description accessible du canevas est mise à jour.

**Mesuré** :
- 1 390 Kio ;
- ordinateur 100 ;
- mobile 87, 91 et 65 (LCP aberrant, voir Problèmes connus) ;
- console propre.

Captures : `research_notes/da-3d/experience/ilot-v10-sol-{bureau,crepuscule,390,clavier,calme}.jpg`. Rapports : `ilot-v10-lighthouse-*.json`.

**À faire** : le mobilier de rue moderne, qui demande de nouveaux modèles HY 3D (sa règle : rien en primitives par script).

### 20 décembre 2026, midi · Décor replacé, collisions, plan « Le coin de Spynel »

Retour de Spynel, avec une capture du personnage collé au tronc du flamboyant : « L'arbre la ne doit pas etre placé la, en plus le joueur le traverse, comme la moto, le lampadaire et les autres arbre, corrige ça » et « Le decor aussi ce n'est pas encore ça, on doit aller beaucoup plus loin dans la personnalisation et la conception d'espace 3d Amenagé ».

**Fait dans `src/ilot.js` :**
- `PLAN`, une source unique des positions.
- La venelle redessinée en arc doux : `TOUR` passe de −3,2 à −0,4 m en z.
- Positions des éléments :

| Élément | Position (x ; z) |
|---|---|
| Flamboyant | (−5 ; −5) |
| Palmiers | (6,4 ; −4,7) et (9,8 ; −6,1) |
| Zém | (2,3 ; −2,5), garé derrière la bordure |
| Lampadaire | (3,7 ; −3,05) |
| Nom | z = 2,25 |

- Les fosses d'arbres suivent `PLAN`.
- `OBSTACLES` :
  - les troncs, le mât, et le zém en 4 cercles le long de sa longueur ;
  - `degage` repousse le personnage et la cible du clic hors des obstacles ;
  - `contourne` fait dévier la marche, au clic comme aux flèches, quand un obstacle est droit devant.
- Point d'accès de test : `ilot.aller(x, z)`.

**Vérifié** : marches forcées à travers le flamboyant, le zém, le lampadaire et le palmier. Il contourne, ne s'approche jamais à moins de 0,24 m de leur bord, et atteint les cibles derrière eux.

**Plan d'aménagement** (`research_notes/da-3d/experience/amenagement/`) :
- l'îlot devient la rue devant sa maison-atelier ;
- 14 pièces numérotées, dont 5 déjà là ;
- ordre des générations HY 3D sur deux jours ;
- consigne de la planche 3 (maison-atelier fermée avec vitrine d'affiches, muret et portail à lattes, deux voisines).

Sa référence est rangée dans `studio/genere/reference-maison-coupe-rue.jpg`. **Bloqué** : quota HY 3D du jour épuisé.

**Police du nom** : la Mourier est réduite aux 6 lettres et intégrée en base64 dans `ilot.html` (3 Ko au lieu de 16, plus de préchargement). Elle n'a pas réglé la mesure aberrante.

**Mesuré** :
- 1 377 Kio ;
- mobile 87, 89, 62 et 88 ;
- ordinateur 100, 94 et 100 ;
- console propre.

Captures : `research_notes/da-3d/experience/ilot-v11-plan-{bureau,crepuscule,390,clavier,calme}.jpg`.

### 20 décembre 2026, après-midi · Passation à Codex

Spynel : « Ça prend trop de temps et le decor est toujours trop vide, ecris le document de passation
parfaitement je vais demander a Codex de prendre le relais un peu pour m'ameliorer tout ça et entamé la suite... ».

- L'en-tête est réécrit pour une reprise sans contexte : projet, état, attentes, règles, carte du code, chaîne des modèles, recommandation.
- « Reprendre en deux minutes », « Commandes utiles », « Problèmes connus » et « Prochaines étapes » sont mis à jour pour le monde 3D.
- Outils sortis du dossier temporaire et rangés dans `design-demos/studio-3d/outils/` :
  - `vite.ilot.config.mjs` : build vers `dist/ilot`, chemins relatifs ;
  - `captures.mjs`, `lighthouse.sh`, `film.mjs`, `compare-modeles.mjs`.
- `blender/avif.mjs` prend maintenant `sharp` dans le projet.
- Tous les outils ont été testés depuis le projet : build, AVIF, comparaison, les cinq captures (`ilot-v12-passation-*`), syntaxe de `lighthouse.sh`.
- Un `AGENTS.md` à la racine renvoie Codex vers ce rapport. Il n'est pas commité.

### 20 décembre 2026 · Reprise avec la rue modélisée directement

- Demande de Spynel : modéliser directement et travailler les détails. Façades, muret, banc, mobilier et kiosque créés dans Blender à partir de la direction du studio en coupe. La vitrine en retrait montre `ma-campagne`, `competition` et `hack-snack`.
- Trois ensembles contrôlés depuis leur usage normal : ouverture du portail au clavier, passage dégagé quand il coulisse, bascule instantanée en mouvement réduit. Les captures montrent la lecture de la rue à deux tailles, avec le jour et le crépuscule.
- Le film montre Spynel qui approche de la vitrine après l'ouverture du portail. La transition vers les intérieurs reste à construire.



### 20 décembre 2026 · La maison en coupe et ses projets

Spynel a demandé une entrée par le portail, un parcours au scroll et une modélisation soignée des intérieurs. La coupe inclut la presse et ses encres, la table sur tréteaux, le mur des identités, le bureau à trois écrans, les gradins, la terrasse plantée et son hôte animé. Les escaliers traversent les trémies. Contrôles de la visite dans Chrome avec ouverture des 19 fiches, lecture des trois sources vidéo, balayage tactile émulé, petite molette, navigation au clavier, mouvement réduit et réentrée au RDC. Captures et film dans `research_notes/da-3d/experience/ilot-v14-*`.

Mesures finales de la rue avant entrée, Lighthouse 12 sur le build local 5196, 1 465 Kio, mobile 95 et 94, ordinateur 93 et 100, accessibilité et bonnes pratiques 100, aucune erreur console. Des passages précédents en parallèle des essais ont donné 84 et 61. Le GLB de la coupe ajoute 461 Kio à la demande, plus les miniatures. Le film de 14 s enregistre le canevas de la rue à la terrasse, les captures incluent les commandes HTML. Vérifier encore sur téléphone physique.

### 20 décembre 2026, fin d'après-midi · Tout refusé, la vision est à revoir

Spynel : « Je n'aime pas du tout. C'est très mal fait, c'est vilain. Tout est vilain. [...] La seule chose que j'ai appréciée, c'est juste le personnage, la moto, l'arbre, les arbres et le lampadaire. [...] il va falloir qu'on revoie ma vision ».

- Veille de 32 sites, avec captures, dans `research_notes/da-3d/vision-2/captures/`.
- Trois images de principe rendues avec ses modèles : `vision-2/cles/`.
- Planche : https://claude.ai/artifact/WdYCgX5XkhzKrLC8JSYikN. Recommandation : le plan-séquence.
- Retour noté dans `gout-spynel` (journal), et leçon promue au profil : un monde 3D se juge comme une illustration (une matière, une lumière, chaque image cadrée).
- Rien n'est construit, en attente de son choix.

### 20 décembre 2026, soir · Le plan-séquence, tableau 1

Spynel : « Le plan-séquence ».

- Bible figée dans `research_notes/da-3d/sequence/DESIGN.md` ; mémoire du projet mise à jour.
- Tableau 1 composé et cuit dans Blender (`blender/tableau1.py`), monté en temps réel (`sequence.html`, `src/sequence.js`).
- Corrections faites en cours de route, toutes vues en capture :
  - Spynel hors cadre en portrait : un cadrage propre au téléphone ;
  - poussière qui faisait de la neige dans le ciel : descendue au ras du sol ;
  - rouges ternes : rendu « Neutral » ;
  - pétales carrés : remplacés par des ovales ;
  - pose en croix en mouvement réduit, et tête qui dérivait : corrigées ;
  - LCP mobile instable, venu du grand nom de l'écran de chargement : le chargement devient un fondu, et l'initialisation est découpée.
- Mesures : mobile 95, 95, 94 ; ordinateur 100, 100 ; accessibilité 100 ; 1 336 Kio ; console propre.
- Film : `research_notes/da-3d/sequence/films/tableau1-v1.mp4`. En attente de son avis.

