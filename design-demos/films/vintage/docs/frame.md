# Charte du film · Vintage Bénin

Seule source de style du film. Tout vient du site en ligne (`vintage-benin.shop`, relevé le 05/10/2026) : rien n'est redessiné de mémoire.

## L'idée

Le héros du site fait tourner un mot : « Achetez, vendez **et économisez. / découvrez. / profitez. / recommencez.** ».
Le film prend cette roue au mot : chaque mot tomate ouvre un chapitre, et chaque chapitre en donne la preuve dans les vraies pages.
Le dernier mot, « recommencez. », relance le film : il boucle sans couture, comme la seconde main.

## Couleurs (rôles)

| Rôle | Hex | Origine |
|---|---|---|
| Ciel (monde de l'accroche et de la fin) | `#4A8BBE` | fond de la vidéo du héros |
| Crème (les lettres VINTAGE) | `#FFF1D4` | vidéo du héros |
| Alice (monde des pages) | `#F4FAFF` | `bg-alice`, fond du site |
| Encre | `#1F1A17` | `text-noir`, barre du haut |
| Céruléen (interface, prix, boutons) | `#3E92CC` | `text-cerulean`, `btn-primary` |
| **Tomate — l'unique accent** | `#FC5130` | `text-tomato` : le mot qui tourne, la remise, le bloc « Vends-le » |
| Voile du héros | `rgba(0,0,9,.65)` | `.video-hero-overlay` |

Quatre mondes, chacun né d'une matière du site qui gonfle et avale l'écran :
ciel (vidéo) → alice (la page) → encre (la barre du haut) → tomate (le bloc « Vends-le ») → alice (le carton) → ciel (le bouton « Déballer la suite »).

## Typographie

- **Fraunces 800**, interlettrage −0,025 em : le titre « Achetez, vendez / et … » (comme le `h1` du site, `font-extrabold tracking-tight`). Prix : Fraunces 700 céruléen (`font-display font-bold`).
- **Inter 500-700** : l'adresse, la barre du haut, les montants secondaires.
- Aucune autre police.

## Le monde et la caméra

- Le titre est un objet du monde : il est à gauche de l'appareil en 16:9, au-dessus en 1:1, 4:5 et 9:16.
- L'appareil : fenêtre de navigateur (16:9, 1:1, 4:5) ou téléphone (9:16) ; il montre les captures à l'échelle exacte du site (1440 ou 390 px CSS), à densité 2 ou 3, pour que les poussées restent nettes.
- Fond texturé de taches organiques (motif des visuels Vintage Social), très pâles, pour que la dérive se lise. Grain discret sur les fonds unis seulement, **jamais sur une capture**.
- Caméra : dérive permanente ; à chaque changement de chapitre, une respiration (recul sur titre + appareil, la roue tourne), puis une poussée franche vers la preuve.

## Mécanismes signature

1. **La roue** : le mot tomate monte d'un cran (1,1 em, power3.out, 0,22 à 0,3 s). 5 crans dans l'accroche, puis un par chapitre.
2. **La matière qui gonfle et avale** : un élément du site s'étire jusqu'à couvrir l'écran et devient le monde suivant (barre encre, bloc tomate, bouton bleu). 3 fois.
3. **Le geste** : curseur (ou doigt en 9:16) qui arrive en une courbe (x power3.out, y power2.out, 0,4-0,45 s) et clique sans hésiter (×0,85, onde).

## Interdits de ce film

Fondu enchaîné entre plans (2 au plus), titre centré sur dégradé, lueurs, particules, rebonds élastiques, grain sur les captures, interface redessinée, texte qui n'est pas celui du site (sauf l'adresse).

## Formats

Une seule partition, quatre compositions : 1920×1080 (16:9), 1080×1080 (1:1), 1080×1350 (4:5), 1080×1920 (9:16, version téléphone : le site mobile, des doigts au lieu du curseur). Zones sûres 9:16 : rien d'important dans les 10 % du haut et les 15 % du bas.
