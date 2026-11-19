# Films de présentation des réalisations

Un film par réalisation, muet, monté en code : chaque image est une fonction pure du temps
(`window.seek(t)`), rendue par Chromium image par image puis encodée par ffmpeg. Les interfaces
ne sont jamais redessinées : ce sont les captures du site, découpées en calques et animées.

Projet pilote : **Vintage Bénin** (`vintage/`), 32 s, quatre formats.
Troisième film : **Mr Crispy** (`crispy/`), 30 s, **16:9 seulement** (choix de Spynel), d'après une maquette Figma : les sources (plats détourés en 4096 px, coups de pinceau, logo, page rendue à 2×) viennent du fichier par le connecteur Figma, et le prototype est filmé sous horloge virtuelle pour son carrousel.
Deuxième film : **Curious.** (`curious/`), 31,2 s, quatre formats, le site **filmé** image par image sous horloge virtuelle (`outils/horloge.js`, `outils/tournage.py`) plutôt que découpé en calques : ses vraies animations, son WebGL, ses survols.

## Le workflow, en six étapes

| # | Étape | Ce qui se passe | Fichiers |
|---|---|---|---|
| 1 | **Rushes** | Le site en ligne est capturé à densité 2 (ordinateur, 1440 px) et 3 (téléphone, 390 px) : pleines pages, calque d'interface du héros sans sa vidéo, cartes isolées, et la position de chaque élément nommé (bouton, prix, cœur…). Les vidéos et images de marque sont téléchargées telles quelles. | `vintage/rush/calques.py`, `vintage/rush/capture.py` |
| 2 | **DA du projet** | Couleurs, polices et matières relevées sur le site (CSS calculé), écrites dans une charte. Une idée par film, tirée du site lui-même. | `vintage/docs/frame.md` |
| 3 | **Découpage** | Plan par plan, au dixième de seconde, avec l'objet qui fait le pont d'un plan au suivant. | `vintage/docs/STORYBOARD.md` |
| 4 | **Assets** | Les captures deviennent des JPEG 4:4:4 et des pièces PNG ; les boîtes vont dans `donnees.js`. | `vintage/prepare.py` |
| 5 | **Film** | Une page HTML, une partition (`T`), quatre compositions calculées depuis le ratio. | `vintage/film.html`, `vintage/film.js`, `outils/motion.js` |
| 6 | **Rendu et contrôle** | Images fixes, planches contact, bandes de 10 images/s autour des gestes rapides, puis rendu final avec flou de mouvement. | `outils/rendu.py`, `outils/planche.py`, `vintage/rendre-tout.sh` |
| 7 | **Voix off** | Script minuté sur les images, généré dans ElevenLabs, découpé dans ses silences et posé phrase par phrase. | `vintage/docs/VOIX-OFF.md` |
| 8 | **Son** | Musique générée sur ElevenLabs Music sur un prompt calé sur le tempo du montage, puis remontée sur l'image (coupes sur les premiers temps, filtres, silence, rewind) ; bruitages ElevenLabs générés d'un coup par l'API, trois variantes chacun, posés à l'image près et juste audibles ; mixage à −14 LUFS. | `outils/analyse_musique.py`, `outils/bruitages-elevenlabs.py`, `vintage/son.py`, `vintage/docs/SON.md` |

## Commandes

```bash
cd design-demos/films/vintage
python3 rush/calques.py desktop && python3 rush/calques.py mobile      # rushes en calques (≈ 3 min)
python3 prepare.py                                                       # assets + donnees.js
python3 ../outils/rendu.py --in film.html --out out/f.mp4 --w 1920 --h 1080 --still 2.4,8.8,26   # images clés
python3 ../outils/rendu.py --in film.html --out out/brouillon.mp4 --w 1920 --h 1080 --jobs 5       # brouillon (≈ 40 s)
./rendre-tout.sh v3                                                      # les quatre formats, flou de mouvement (≈ 10 min)
python3 ../outils/planche.py out/vintage-16x9-v3.mp4 --fps 2            # planche contact horodatée
```

Formats rendus : 1920×1080 (16:9), 1080×1920 (9:16, version téléphone : le site mobile et des
doigts au lieu du curseur), 1080×1080 (1:1), 1080×1350 (4:5). Une seule partition : les quatre
films racontent la même chose au même moment, chacun composé pour son écran.

## Ce qui ne se versionne pas

`rush/` (sauf ses scripts), `assets/` (sauf les polices) et `out/` sont lourds et se régénèrent.

## Filmer un site animé (Curious.)

Quand le site vit surtout de ses animations (WebGL, transitions, survols), on le filme au lieu de le redessiner :

```bash
cd design-demos/films/curious
python3 ../outils/tournage.py --scenario rush/scenario.py --appareil ordinateur --out rush/ordinateur   # ≈ 1 min 40
python3 ../outils/tournage.py --scenario rush/scenario.py --appareil telephone --out rush/telephone     # ≈ 45 s
python3 prepare.py                                  # le pointeur et les boîtes suivies, image par image → assets/journaux.js
python3 ../outils/rendu.py --in film.html --out out/f.mp4 --w 1920 --h 1080 --still 2,9.8,23   # images clés
python3 ../outils/planche-fixes.py out/f            # planche des images clés
./rendre-tout.sh v01                                # les quatre formats, flou de mouvement (≈ 6 min)
```

`outils/horloge.js` remplace le temps du navigateur (minuteries, images d'animation, animations CSS et Web Animations) par un temps
virtuel ; `outils/tournage.py` avance ce temps par pas de 1/60 s, pilote le pointeur ou le doigt selon le scénario (gestes datés,
cibles en sélecteurs CSS) et capture les images. Le film (`curious/film.js`) pose ces images dans une fenêtre ou un téléphone, dirige
la caméra par des boîtes à montrer (chaque format calcule son cadrage), dessine le curseur depuis le journal du tournage.

## Filmer un prototype Figma (Mr Crispy)

Le prototype (`figma.com/proto/…&hide-ui=1`) se filme comme un site : `PRECHAUFFE` laisse son moteur charger en temps virtuel,
`WEBGL_TOUJOURS` le laisse dessiner à chaque pas. Ses parties statiques (la page sous l'accueil) se font mieux depuis le rendu
du fichier à 2× : Figma lisse la molette avec du retard. Le connecteur Figma (`get_metadata` nœud par nœud, `download_assets`)
donne les images sources et les calques ; au-delà de 20 images par nœud, il faut descendre aux nœuds enfants.

**Définition des captures** : `Page.captureScreenshot` capture à 1 px par px CSS si on ne lui donne pas une zone avec son
échelle (`clip.scale` = densité) ; `tournage.py` la donne depuis le 06/10/2026. Les premiers rushes de Curious (v01) étaient
à 1440 × 900 et 405 × 720 ; la v02 est tournée à 2880 × 1800 et 1620 × 2880.

## Pour la réalisation suivante

1. Copier `vintage/rush/calques.py`, adapter `BASE`, les pages et les éléments nommés.
2. Écrire la charte et l'idée du film à partir du site (une idée qui raconte le site lui-même).
3. Reprendre la structure de `film.js` : monde, appareil, pages, titre, partition. Les outils de
   `outils/` ne changent pas.
