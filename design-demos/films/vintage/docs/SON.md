# Bande-son · « Et recommencez. » · Vintage Bénin

v05. Trois sources réelles, toutes générées sur ElevenLabs par Spynel ; le code (`son.py`, outils partagés `../outils/son.py`) ne compose ni ne synthétise rien : il monte, nettoie, pose et mixe.

| Source | Fichier |
|---|---|
| Voix off (voix « Clémence - Advertising ») | `audio/voix/voix-elevenlabs.mp3` |
| Musique « Cotonou Chic » (ElevenLabs Music, afro mélo) | `audio/musique/cotonou-chic.mp3` |
| 12 bruitages × 3 variantes (ElevenLabs Sound Effects) | `audio/bruitages/<nom>-<variante>.mp3`, prompts dans `bruitages.json` |

La v03 (musique et bruitages synthétisés en code) a été refusée : trop synthétique, trop cartoon, trop forte. La v04 montait le morceau en sept coupes qui cassaient le cycle d'accords et décalaient la mesure (un temps de silence ajouté avant le drop) : « des cuts bizarres qui gâchent le fil ».

## La musique, remontée sur l'image

Le morceau est à 100,0 BPM (mesuré : `../outils/analyse_musique.py`), un premier temps de mesure toutes les 2,4 s depuis 0, et ses accords tournent en boucle sur 4 mesures (la♭, si♭, mi♭, si♭). Les attaques de chaque mesure arrivent 10 à 30 ms après la barre.

Trois règles pour qu'aucun raccord ne s'entende :

1. **La mesure ne se décale jamais.** Dans le film, elle démarre à 2,9 s et reste la même jusqu'à la fin (vérifié : le premier temps reste le plus fort dans chaque partie).
2. **On ne saute qu'à la même place dans le cycle d'accords**, vers une mesure qui ressemble à celle qui aurait suivi (harmonie, timbre, niveau mesurés temps par temps). Le groove et le drop sont presque identiques : on peut passer de l'un à l'autre sans que ça s'entende.
3. **Chaque raccord est caché** : un arrêt du morceau, un filtre, ou le rewind ; fondu enchaîné à puissance constante de 14 ms, fini avant l'attaque (aucun saut d'échantillon dans le fondu).

| Film | Morceau | Ce qui se passe |
|---|---|---|
| 0 → 2,9 | fin de l'intro | Filtre fermé qui s'ouvre pendant la roue du titre ; la voix est seule devant. |
| 2,9 → 5,3 | mesure d'avant le groove | Le groove arrive avec le site ; le morceau s'arrête sur le 4e temps (4,7 s) : **1er raccord**, caché par cet arrêt. |
| 5,3 → 14,9 | groove (2e phrase) | Le groove entier ; sa propre transition vers le break tombe à 14,9 s, quand l'encre couvre l'écran. |
| 14,9 → 17,3 | break | La batterie sort, le monde encre. Le filtre se ferme sur la fin de la mesure. |
| 17,3 → 24,5 | montée | **2e raccord**, sous le filtre ; la montée commence sous l'encre puis s'ouvre jusqu'au drop. Les trois étapes tombent sur les temps, la 3e avec le coup d'avant le drop. |
| 24,5 | drop | Le **drop** part avec « tu es payé » et les pièces. |
| 26,25 → 26,9 | rewind | **Le disque recule** : la main le freine sur le 4e temps, le relance en arrière, il s'arrête ; « Et tu recommences ». |
| 26,9 → 29,3 | montée (dernière mesure) | La montée revient du fond (filtre qui s'ouvre) pendant que le carton rassemble le monde. |
| 29,3 → 31,1 | drop | Le drop revient avec le logo. |
| 31,1 → 32 | coup final | Le dernier clic déclenche le coup final du morceau (même accord), qui s'éteint avec le film. |

## Les bruitages

Peu de sons, bas, réalistes, sur les gestes qui comptent ; aucun « pop » d'apparition, aucune signature sonore. Chaque niveau est réglé pour que le son dépasse juste la musique et la voix dans sa meilleure bande de tiers d'octave (mesuré), pas plus.

- **Clics** (`clic-3`) sur chaque clic du curseur ; en 9:16, un **tap** de doigt (`tap-2`) avec un soupçon de l'aigu du clic pour qu'il passe sur un haut-parleur de téléphone. Les clics ne s'effacent pas sous la voix.
- **Souffles** (`souffle-1`, `souffle-2`) ramenés à la durée de chaque mouvement de caméra, coupés sous 150 Hz pour ne pas brouiller la basse du morceau. Volontairement à la limite de l'audible.
- **Cartes** (`cartes-2`) quand la liste s'ouvre ; une **carte** (`cartes-1`) sous chaque engagement.
- **Feutre** (`feutre-1`) qui barre l'ancien prix et souligne la fin du flux ; **tampon** (`tampon-2`) qui pose la remise ; feutre léger (`feutre-2`) sur les garanties.
- **Nappes** (`nappe-1`, `nappe-3`) : le sommet du souffle grave tombe quand l'encre puis le tomate couvrent tout l'écran.
- **Pièces** (`pieces-2`) sur « tu es payé » ; **rembobinage** (`rembobinage-3`) discret sous le rewind du disque.
- **Carton** (`carton-3`) qui se referme sur le monde, **clavier** (`clavier-3`) quand l'adresse se tape, **déballage** (`deballage-1`) au dernier clic.

Pour essayer une autre variante : changer le numéro dans `CHOIX` en haut de la partie bruitages de `son.py`, puis relancer.

## Le mixage

| Couche | Réglage |
|---|---|
| Voix | Coupe-bas 85 Hz, −2,5 dB à 250 Hz, présence +2,5 dB à 3,6 kHz, de-esser, compression 3:1 ; −16 LUFS. Découpée dans ses silences, chaque phrase posée sur son image, en gardant au moins la respiration de la prise entre deux phrases ; « Tu publies, on livre, tu es payé » est posé d'une traite. |
| Musique | −17 LUFS, puis s'efface de 10 dB sous la voix (5 dB dans l'intro et le monde encre) ; entre deux phrases à moins de 0,5 s, elle reste baissée pour ne pas pomper. Encoche de −5 dB à 2,6 kHz et −1,5 dB à 1,1 kHz pendant que la voix parle. |
| Bruitages | Gain fixe de bus (−3,4 dB), niveaux absolus identiques dans les quatre formats ; −3 dB sous la voix, sauf les clics. Stéréo qui suit la place à l'écran, plus serrée en carré et en vertical. |
| Master | Légère compression, −14 LUFS intégrés, crête vraie −1,9 dBTP (AAC 320 kb/s, 48 kHz). |

Mesuré sur les trames où la voix parle : la voix passe au moins 6 dB au-dessus de la musique (pondération K) et au moins 10,7 dB dans la bande 1-4 kHz, celle qui porte l'intelligibilité.

## Fichiers

- `out/livraison/vintage_v05_<format>.mp4` : le film avec voix, musique et bruitages.
- `audio/stems/<format>/{voix,musique,bruitages}.wav` : les pistes séparées (24 bits), pour un remixage ou une version sans musique.
- `audio/musique-montee.wav` : la musique remontée seule, avant mixage.

## Recalculer

```bash
python3 son.py          # les quatre formats
python3 son.py 9x16     # un seul format
```

## Droits

Musique et bruitages viennent d'ElevenLabs : avant de diffuser la vidéo en publicité, vérifier que l'abonnement utilisé pour les générer couvre l'usage commercial. Un titre du commerce (Tiakola ou autre) ne peut pas entrer dans ce montage : la pub serait coupée ou réclamée par les plateformes.
