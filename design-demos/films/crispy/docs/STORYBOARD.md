# Storyboard : Le menu tourne · Mr Crispy · 30 s · 16:9 seulement · muet · 100 BPM

```
SOURCE       le fichier Figma de Spynel (xSiBjZ3JN99ihmTEbOb0z4), lu avec le connecteur Figma : les six plats détourés en 4096 px,
             les coups de pinceau du site, le logo, la page entière rendue à 2× ; le prototype filmé sous horloge virtuelle
             pour son carrousel (rush/ordinateur, 3840 × 2160, 30 i/s)
MONDE        le mur gris du site (#D9D9D9) et ses coups de pinceau blancs
IDÉE         à chaque plat du carrousel, le mur prend un coup de pinceau de sa couleur
COULEURS     burger #FCB833 · pizza #FF5800 · frites #FFE26F · chawarma #5F573B · smoothie #FA736B · jus #73B700
BOUCLE       la fin repeint tout en gris : la dernière image est le mur nu de la première
```

Grille : un temps = 0,6 s. La transition du carrousel dure 1,2 s dans le prototype, soit deux temps.

| t (s) | Ce qu'on voit | Caméra | Pont |
|---|---|---|---|
| 0,0 – 2,4 | Mur gris ; un coup de pinceau blanc, le logo MR CRISPY s'y imprime, un trait jaune dessous. | Fixe, le logo respire. | Le logo. |
| 2,4 – 3,4 | Le logo file vers la barre du site ; la fenêtre naît derrière lui, sur le mur peint. | La fenêtre grandit depuis son logo. | Le logo devient celui du site. |
| 3,4 – 11,4 | Le carrousel : clic sur chaque point (4,8 · 6,0 · 7,2 · 8,4 · 9,6), le plat suivant glisse, la forme change de couleur ; à chaque clic, un coup de pinceau de la couleur du plat sur le mur. | Alterne gros plan sur le plat (pizza, chawarma, jus) et plan large (frites, smoothie : le mur peint). | La couleur. |
| 11,4 – 22,8 | La page défile : catégories, promos (elles se soulèvent), « About », la livraison, le menu (les huit cartes se soulèvent en vague), avis, actualités, galerie (les photos se soulèvent), pied de page. | Plein écran, poussées sur le livreur, les cartes, la galerie. | Le grand logo du pied. |
| 22,8 – 24,0 | Le pied de page ; la caméra cadre son grand logo à la taille et à la place du logo de la fin. | Poussée. | Le logo. |
| 24,0 – 24,7 | Un coup de pinceau blanc balaie la page : derrière lui, le mur gris et le logo, resté immobile. | Fixe. | Le mur. |
| 24,6 – 27,6 | Les six plats se posent autour du logo, un par temps, chacun sur une tache de sa couleur. | Fixe. | Le menu. |
| 27,9 – 28,6 | « Commandez maintenant » se pose sous le logo ; le curseur arrive et clique. | Fixe. | Le clic. |
| 28,85 – 30,0 | Un coup de pinceau gris repeint tout de la couleur du mur. La boucle repart. | — | Le mur nu. |

La descente dans la page n'est pas filmée dans le prototype : Figma lisse la molette avec du retard et cette partie est
statique ; le film fait défiler le rendu Figma à 2× (`assets/page/`), l'accueil y est remplacé par la dernière image du
carrousel (le jus), sans couture.
