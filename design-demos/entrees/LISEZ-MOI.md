# Entrées du décor du hero

Dépose ici, puis lance `python3 design-demos/decoupe-fenetre.py` :

| Fichier | Rôle | Obligatoire |
|---|---|---|
| `decor-16x9.png` | le rendu pour ordinateur, vitre en vert `#00B140` | oui |
| `decor-4x5.png` | le même plan pour téléphone | non |
| `decor-nuit-16x9.png`, `decor-nuit-4x5.png` | la version nuit | non — sans elle, le décor se retire en mode sombre |
| `vue.gif` (ou `.mp4`, `.mov`, `.webm`) | ce qu'on voit par la fenêtre | non |

La découpe rend la vitre transparente, convertit la vue en vidéo légère,
et écrit la fiche directement dans `index.html`. Pour tout retirer :
`python3 design-demos/decoupe-fenetre.py --retire`.

Les fichiers déposés ici ne sont pas versionnés : ce sont des sources
lourdes. Seuls les fichiers produits dans `public/assets/hero/` le sont.
