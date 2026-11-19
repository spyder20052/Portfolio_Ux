# Hero « Hors ligne » : prompts des calques

Les images générées vont dans `design-demos/hero-nuit/calques/`, sous les noms indiqués.

## La méthode

1. **Générer d'abord la scène maîtresse (P0)**, puis relancer jusqu'à ce que le style te plaise. Elle fixe la
   lumière, la palette, la ligne d'horizon et le grain. Rien d'autre ne se génère avant.
2. **Générer chaque calque à partir de P0** en image de référence : style reference, « image prompt », ou mode
   édition « isole seulement… ». Sans référence commune, les calques ne s'accordent pas.
3. **Chaque calque doit être complet derrière ce qui le cache.** En parallaxe, les plans glissent et révèlent ce qui
   était masqué : le ciel continue derrière les collines, les collines continuent derrière l'herbe.
4. **Format :** le plus large possible, en paysage 21:9 (idéalement 3840 × 1646, sinon 2560 × 1097). La ligne
   d'horizon se place à 62 % de la hauteur, la même sur tous les calques. Pour la version téléphone, je recadre le
   centre : garde l'essentiel dans le tiers central.
5. **Transparence :**
   - si ton outil sait exporter un PNG transparent (ChatGPT ou gpt-image : « transparent background »), demande-le ;
   - sinon, fond uni **magenta #FF00FF**, une couleur absente de la scène, que je détoure ensuite.
   - Jamais de vert : il bave sur le bleu et l'or.
6. **Le margouillat ne se génère pas.** Je le dessine moi-même en pixels blancs, image par image (repos, course,
   saut, tête levée), pour qu'il reste net et animable. Idem pour les lucioles et le scintillement des étoiles, faits
   en code.

## La palette (relevée sur ta référence)

| Rôle | Hex |
|---|---|
| Haut du ciel | `#011C4B` |
| Milieu du ciel | `#013368` |
| Bas du ciel, près de l'horizon | `#045189` |
| Herbe éclairée | `#D99E40` → `#E7B43B` |
| Herbe dans l'ombre | `#031948` → `#042A60` |
| Source de lumière | `#FDF708`, en tout petit |

Le bloc de style, identique dans chaque prompt (il y est déjà, rien à coller) :

> STYLE: painterly digital illustration, cinematic night, deep saturated navy-to-cobalt blue palette
> (#011C4B, #013368, #045189), warm golden-amber light on grass (#D99E40, #E7B43B), visible fine brush texture and
> subtle film grain, soft atmospheric haze, calm and quiet mood, flat 2D layered look, no outlines, no text, no
> people, no vehicles, no logos.

---

## P0 · La scène maîtresse → `00-maitresse.png`

```
Wide cinematic landscape at night, ultra-wide 21:9. A vast quiet savanna field in southern Benin under an immense
starry sky. Horizon line at 62% of the image height, slightly rolling. Far away, soft layered blue hills fading
into haze. In the middle distance, a few silhouettes of oil palms and one large baobab, dark blue, not black.
In the lower-left third, an old hurricane lantern sits on the ground among the grass, casting a warm golden glow
that lights up a wide band of tall wild grass in amber and gold; the light fades smoothly into deep blue grass
everywhere else. Foreground: tall thin grass blades in dark navy, slightly out of focus, framing the bottom edge.
The sky is a smooth gradient from deep navy at the top to cobalt near the horizon, with faint clouds of mist and a
soft milky way band crossing diagonally, hundreds of tiny white stars of different sizes. Large empty calm space
in the upper half and in the left third for text.
STYLE: painterly digital illustration, cinematic night, deep saturated navy-to-cobalt blue palette (#011C4B,
#013368, #045189), warm golden-amber light on grass (#D99E40, #E7B43B), visible fine brush texture and subtle film
grain, soft atmospheric haze, calm and quiet mood, flat 2D layered look, no outlines, no text, no people, no
vehicles, no logos.
```

---

## Les calques, du fond vers l'avant

Chaque prompt commence par « Using the reference image for style, palette, lighting and horizon position: ».

### C1 · Le ciel seul → `01-ciel.png` (opaque)
```
Using the reference image for style, palette, lighting and horizon position: only the night sky, filling the
whole frame, ultra-wide 21:9. Smooth gradient from deep navy #011C4B at the top to cobalt #045189 at the bottom,
faint drifting mist clouds, very subtle painterly texture and film grain. NO stars, NO ground, NO hills, NO trees.
The gradient continues all the way down to the bottom edge.
STYLE: painterly digital illustration, cinematic night, deep saturated navy-to-cobalt blue palette (#011C4B,
#013368, #045189), warm golden-amber light on grass (#D99E40, #E7B43B), visible fine brush texture and subtle film
grain, soft atmospheric haze, calm and quiet mood, flat 2D layered look, no outlines, no text, no people, no
vehicles, no logos.
```

### C2 · Étoiles et voie lactée → `02-etoiles.png` (transparent)
```
Using the reference image for style: only the stars and a soft diagonal milky way band, on a transparent
background (or flat solid #FF00FF background). Hundreds of tiny white and pale-blue stars of varied sizes, a few
slightly brighter ones, the milky way as a delicate translucent haze of dust and tiny stars. Stars spread over the
whole frame, denser in the upper half. Nothing else. Ultra-wide 21:9.
STYLE: painterly digital illustration, cinematic night, deep saturated navy-to-cobalt blue palette (#011C4B,
#013368, #045189), warm golden-amber light on grass (#D99E40, #E7B43B), visible fine brush texture and subtle film
grain, soft atmospheric haze, calm and quiet mood, flat 2D layered look, no outlines, no text, no people, no
vehicles, no logos.
```

### C3 · Collines lointaines → `03-collines-loin.png` (transparent au-dessus)
```
Using the reference image for style, palette and horizon position: only the farthest range of low rolling hills,
as soft hazy silhouettes in muted blue (#0A4A85 fading to #045189), barely darker than the sky, with atmospheric
mist on their ridges. Their ridgeline sits just above the horizon at 58-62% height. Below the ridgeline the hills
continue down to the bottom edge of the image as solid hazy blue. Everything above the ridge is transparent (or
flat #FF00FF). Ultra-wide 21:9, seamless and wider than needed on both sides.
STYLE: painterly digital illustration, cinematic night, deep saturated navy-to-cobalt blue palette (#011C4B,
#013368, #045189), warm golden-amber light on grass (#D99E40, #E7B43B), visible fine brush texture and subtle film
grain, soft atmospheric haze, calm and quiet mood, flat 2D layered look, no outlines, no text, no people, no
vehicles, no logos.
```

### C4 · Arbres du milieu → `04-arbres.png` (transparent)
```
Using the reference image for style, palette and horizon position: only the middle-distance tree line, a few
scattered silhouettes of oil palms and one large baobab on the right third, standing on the horizon line at 62%
height, in dark blue (#032A5C), softly lit from below by a very faint warm rim on the trunks. A thin strip of dark
blue ground under them continues to the bottom edge. Everything else transparent (or flat #FF00FF). Ultra-wide
21:9, left third kept almost empty.
STYLE: painterly digital illustration, cinematic night, deep saturated navy-to-cobalt blue palette (#011C4B,
#013368, #045189), warm golden-amber light on grass (#D99E40, #E7B43B), visible fine brush texture and subtle film
grain, soft atmospheric haze, calm and quiet mood, flat 2D layered look, no outlines, no text, no people, no
vehicles, no logos.
```

### C5 · Le champ éclairé → `05-champ.png` (transparent au-dessus)
```
Using the reference image for style, palette and horizon position: only the main grass field, from the horizon
line (62% height) down to the bottom edge. Tall wild savanna grass with fine individual blades, lit by a warm
golden lantern glow coming from the lower-left third: a wide band of amber and gold grass (#D99E40, #E7B43B)
fading smoothly into deep blue grass (#042A60, #031948) on the right and toward the bottom. Do NOT draw the lantern
itself, only its light on the grass. Top edge of the grass is irregular with individual blades against a
transparent sky (or flat #FF00FF). Ultra-wide 21:9.
STYLE: painterly digital illustration, cinematic night, deep saturated navy-to-cobalt blue palette (#011C4B,
#013368, #045189), warm golden-amber light on grass (#D99E40, #E7B43B), visible fine brush texture and subtle film
grain, soft atmospheric haze, calm and quiet mood, flat 2D layered look, no outlines, no text, no people, no
vehicles, no logos.
```

### C6 · La lampe tempête → `06-lampe.png` (transparent, carré)
```
Using the reference image for style and lighting: a single old metal hurricane lantern standing upright, seen
from a low angle, glass chimney glowing with a warm yellow flame (#FDF708 core, amber around), painterly, a few
grass blades in front of its base. Isolated on a transparent background (or flat #FF00FF), no halo painted around
it, square 1:1, 1024 x 1024.
STYLE: painterly digital illustration, cinematic night, deep saturated navy-to-cobalt blue palette (#011C4B,
#013368, #045189), warm golden-amber light on grass (#D99E40, #E7B43B), visible fine brush texture and subtle film
grain, soft atmospheric haze, calm and quiet mood, flat 2D layered look, no outlines, no text, no people, no
vehicles, no logos.
```
Le halo autour de la lampe est fait en code : il respire doucement, et la flamme vacille sans jamais clignoter.

### C7 · Herbe de premier plan → `07-herbe-avant.png` (transparent)
```
Using the reference image for style and palette: only foreground tall grass blades and a few seed heads, very
close to the camera, dark navy (#031948) with faint cool rim light, slightly out of focus (soft depth of field),
rising from the bottom edge up to about 25% of the image height, denser at the left and right edges, sparse in the
center. Everything else transparent (or flat #FF00FF). Ultra-wide 21:9.
STYLE: painterly digital illustration, cinematic night, deep saturated navy-to-cobalt blue palette (#011C4B,
#013368, #045189), warm golden-amber light on grass (#D99E40, #E7B43B), visible fine brush texture and subtle film
grain, soft atmospheric haze, calm and quiet mood, flat 2D layered look, no outlines, no text, no people, no
vehicles, no logos.
```

### C8 · Brume au sol → `08-brume.png` (transparent, facultatif)
```
Using the reference image for style: only a thin layer of soft blue night mist lying over the field, a
horizontal band at 55-70% height, semi-transparent white-blue (#9FC3E8 at low opacity), very soft edges. Everything
else transparent (or flat #FF00FF). Ultra-wide 21:9.
STYLE: painterly digital illustration, cinematic night, deep saturated navy-to-cobalt blue palette (#011C4B,
#013368, #045189), warm golden-amber light on grass (#D99E40, #E7B43B), visible fine brush texture and subtle film
grain, soft atmospheric haze, calm and quiet mood, flat 2D layered look, no outlines, no text, no people, no
vehicles, no logos.
```

---

## Ce que je fais ensuite avec les calques

| Calque | Profondeur | Mouvement |
|---|---|---|
| 01 ciel | fond | fixe |
| 02 étoiles | très loin | dérive lente, scintillement en code |
| 03 collines | loin | parallaxe ×0,1 |
| 08 brume | loin | glisse latéralement, très lent |
| 04 arbres | milieu | parallaxe ×0,25 |
| 05 champ + 06 lampe | sujet | parallaxe ×0,5, le margouillat y vit |
| 07 herbe avant | devant | parallaxe ×1,2, léger flou |

La parallaxe suit la souris, l'inclinaison du téléphone (si permise) et le défilement. En mouvement réduit, tout est
fixe. Avant de construire, je détoure, je retouche les raccords, puis j'exporte en AVIF et WebP en trois tailles,
pour tenir le budget de poids et le LCP.

Si un calque ne colle pas, ne le corrige pas toi-même : envoie-le tel quel, je te dirai quoi relancer.

---

# Le personnage : le margouillat en pixels

Les images générées vont dans `design-demos/hero-nuit/sprites/`.

## Les règles du sprite

- **Grille fixe : 64 × 48 pixels par image**, le lézard vu de profil, tête vers la droite, posé sur la même
  ligne de sol (les pattes à 4 px du bas) dans toutes les images. Je retourne le sprite en code pour la gauche.
- **Deux couleurs seulement**, plus la transparence :
  - le corps en blanc `#FFFFFF`, comme le pixel de ta référence ;
  - la tête et le haut du cou en or `#E7B43B`, la couleur du mâle agama au naturel et l'accent du site ;
  - l'œil en un seul pixel `#011C4B`.
  Pas d'anticrénelage, pas de dégradé, pas d'ombre.
- **Chaque animation en bande horizontale**, images collées, sans marge, fond transparent (sinon `#FF00FF`).
- Je reprends tout au pixel près : alignement sur la grille, pieds calés, couleurs ramenées à la palette. Une image
  un peu fausse se corrige, pas besoin de relancer pour un détail.
- **Outil conseillé : PixelLab.** Il crée un personnage, puis anime ce même personnage, ce qui garde la cohérence
  d'une image à l'autre. Sinon : la fiche S0 d'abord, puis chaque bande avec S0 en référence.

## S0 · La fiche du personnage → `s0-fiche.png`

```
Pixel art character sheet, 1-bit style, crisp hard pixels, no anti-aliasing, no gradients, no shading.
A small agama lizard (West African rainbow lizard, "margouillat"), seen in strict side profile facing right,
body and long tail pure white #FFFFFF, head and upper neck golden #E7B43B, one single dark navy pixel #011C4B for
the eye. Charming, minimal, iconic silhouette readable at tiny size, in the spirit of classic offline 1-bit
sprites but an original character. Sprite size 64x48 pixels, feet on a baseline 4 px above the bottom.
Show 4 poses side by side on a transparent background: standing, mid-run, jumping, head raised looking up.
No text, no frame, no background.
```

## Les animations (une bande par ligne, avec S0 en référence)

Chaque prompt commence par : « Same pixel art agama lizard as the reference sheet, same 64x48 grid, same
two colors (white body, golden #E7B43B head, navy eye pixel), crisp 1-bit pixels, no anti-aliasing, side view
facing right, feet on the same baseline, horizontal sprite strip on a transparent background: », puis :

| Fichier | Images | Fin du prompt | Rôle dans le site |
|---|---|---|---|
| `a01-repos.png` | 4 | `idle breathing loop, very subtle body rise and fall, tail tip moving one pixel` | attend dans l'herbe |
| `a02-clin.png` | 3 | `eye blink: open, half, closed` | se glisse dans le repos |
| `a03-pompes.png` | 6 | `signature agama head-bob push-ups: front legs extend and bend twice, head bobbing up and down` | son salut, à l'arrivée et au clic |
| `a04-course.png` | 8 | `fast run cycle loop, legs alternating, body low and flat, tail swinging side to side` | traverse le champ au défilement |
| `a05-marche.png` | 6 | `slow walk cycle loop, careful steps, tail dragging slightly` | se déplace vers une lumière |
| `a06-saut.png` | 7 | `jump: crouch anticipation, take-off stretched, rising, apex tucked, falling, landing squash, recover` | Espace ou tap |
| `a07-gobe.png` | 5 | `catches a firefly: head lunges forward, quick pixel tongue out, snap, head back, satisfied` | attrape une luciole |
| `a08-leve-tete.png` | 4 | `slowly raises head and front body to look up at the sky, then holds` | regarde les étoiles |
| `a09-demi-tour.png` | 4 | `turns around from facing right to facing left` | change de sens |
| `a10-surpris.png` | 4 | `startled: small jump in place, body stiff, tail up, then freezes` | la souris passe trop près |
| `a11-grimpe.png` | 6 | `climbing a vertical wall upward, seen from the side, body vertical, legs alternating` | monte sur le mur (À propos) |
| `a12-assis-ciel.png` | 4 | `resting on top of a wall, belly flat, head raised toward the sky, slow breathing loop` | contemple la constellation |
| `a13-dort.png` | 4 | `falls asleep: eyes close, body lowers flat, then slow sleep breathing loop` | après 20 s sans geste |
| `a14-signal.png` | 6 | `sends a signal: stands tall on front legs, head pointing up to the sky, two quick head-bobs, holds` | envoi du message (Contact) |

Facultatif, pour la fin du parcours : `a15-chute.png` (`small stumble and recovery after landing badly`) et
`a16-queue.png` (`sitting still, only the tail curling and uncurling, slow loop`).

En code, j'ajoute les lucioles (points jaunes `#FDF708` d'un pixel, avec leur halo), la poussière au saut et
l'ombre sous ses pattes, pour que le personnage soit bien posé dans le décor peint.
