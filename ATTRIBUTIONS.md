# Attributions des composants

Les composants de `src/components/` ne sont pas ecrits par ce projet. Ils sont copies
depuis quatre bibliotheques publiques. Ce fichier dit d'ou vient chaque fichier, sous
quelle licence, et ce qui a ete modifie.

## Amicro — `src/components/amicro/`

- Site : https://amicro.vercel.app/cards
- Depot : https://github.com/Subhan-code/Amicro--Micro-transitions-
- Licence : MIT, Copyright (c) 2026 SYED SUBHAN UDDIN
- Copie depuis : `src/components/cards/*.tsx` du depot, et `registry/ui/text-morph.json`
  pour `TextMorph.tsx` (page https://amicro.vercel.app/loaders/text-morph)

| Fichier | Page source |
|---|---|
| CardArc5.tsx | /cards/card-arc-5 |
| CardArc7.tsx | /cards/card-arc-7 |
| CardLongArc5.tsx | /cards/card-long-arc-5 |
| CardLinearSpread.tsx | /cards/card-linear-spread |
| CardCornerFan.tsx | /cards/card-corner-fan |
| CardStampArc.tsx | /cards/card-stamp-arc |
| CardCascadeStagger.tsx | /cards/card-cascade-stagger |
| CardScatterSpread.tsx | /cards/card-scatter-spread |
| CardWheelFan.tsx | /cards/card-wheel-fan |
| CardCarousel.tsx | /cards/card-carousel-mono |
| CardCoverFlow.tsx | /cards/card-cover-flow-mono |
| CardTimeMachine.tsx | /cards/card-time-machine-mono |
| FocusBlur.tsx | dossier `cards` du depot |
| TextMorph.tsx | /loaders/text-morph |

**Modification :** neuf fichiers recoivent `as const` sur leur objet `springConfig`.
Amicro compile sans `strict`, ce projet compile avec. Sans cette annotation,
`type: "spring"` s'elargit en `string` et le typage de motion refuse la valeur.
Aucun comportement ne change. Rien d'autre n'est touche.

## Transitions.dev — `src/components/transitions/`

- Site : https://transitions.dev/
- Licence : usage libre en projets personnels et commerciaux, modification libre.
  Redistribution de la collection en tant que bibliotheque concurrente interdite.
  Voir https://transitions.dev/terms.html
- Copie depuis : l'onglet **React** de chaque page `detail.html?t=<slug>`
- Aucun composant payant « Pro » n'a ete repris.

| Fichier | Page source |
|---|---|
| like-button.jsx | ?t=like-button |
| success-check.jsx | ?t=success-check |
| toggle.jsx | ?t=toggle |
| checkbox-check.jsx | ?t=checkbox-check |
| 3d-tilt.jsx | ?t=3d-tilt |
| avatar-group-hover.jsx | ?t=avatar-group-hover |
| learn-more-hover.jsx | ?t=learn-more-hover |
| tooltip-open-close.jsx | ?t=tooltip-open-close |
| accordion.jsx | ?t=accordion |
| tabs-sliding.jsx | ?t=tabs-sliding |

**Extension :** ces extraits sont publies en JavaScript, pas en TypeScript.
Ils portent donc `.jsx`, et `tsconfig.json` active `allowJs` avec `checkJs: false`.

**Modification :** dans `accordion.jsx`, quatre accents graves internes au litteral
`__TRANSITION_STYLES` sont echappes. Le generateur de transitions.dev insere le CSS
dans un litteral de gabarit sans les echapper, et deux commentaires CSS contiennent
`` `d:` ``. Le fichier publie ne compile pas en l'etat. Bug amont.

**Apparence :** ces extraits ne portent que le mouvement. La taille, la couleur et la
forme sont fournies par `src/demo/demo.css`, ecrit pour ce projet.

## Canvas UI — `src/components/canvasui/`

- Site : https://canvasui.dev/components
- Depot : https://github.com/DavidHDev/canvas-ui
- Licence : MIT + Commons Clause, Copyright (c) 2026 David Haz.
  Usage libre en produit, revente ou redistribution des composants interdite.
- Copie depuis : `https://canvasui.dev/r/<nom>-react.json`

| Fichier | Source |
|---|---|
| Ripple.tsx | /r/ripple-react.json |
| DecryptReveal.tsx | /r/decrypt-reveal-react.json |
| ../rect-cache.ts | `src/lib/rect-cache.ts` du depot |

**Ajout :** `rect-cache.ts` est importe par `DecryptReveal.tsx` mais absent de son
entree de registre. Recupere dans le depot et place a `src/components/rect-cache.ts`,
le chemin qu'attend l'import `../rect-cache`. Bug amont.

**Support :** l'effet WebGL ne s'affiche qu'avec l'API HTML-in-Canvas, aujourd'hui
limitee a Chrome. Ailleurs, les composants detectent l'absence de support et rendent
le contenu HTML normal. Rien ne casse.

## Beautiful UI — `src/components/beautifui/`

- Site : https://www.beautifului.dev/
- Depot : https://github.com/slev12397/beautiful-ui
- Licence : MIT, Copyright (c) 2026 Shane Levine
- Copie depuis : `https://www.beautifului.dev/r/<nom>.json`

| Fichier | Source |
|---|---|
| LoadingState.tsx | /r/loading-state.json |
| ThinkingState.tsx | /r/thinking-state.json |
| StreamingText.tsx | /r/streaming-text.json |
| ToolChips.tsx | /r/tool-chips.json |
| ContextCards.tsx | /r/context-cards.json |
| CodeBlock.tsx | /r/code-block.json |
| ../../styles/foundation.css | /r/foundation.json |

**Modification :** `foundation.css` contenait un fragment orphelin, la fin d'un bloc
`@media (max-width: 640px)` prive de sa ligne d'ouverture, reste du decoupage des
regles propres a RecordsTable. Tailwind refusait de compiler le fichier. Les quatre
lignes ont ete supprimees, conformement au fichier d'origine du depot. Bug amont.

## Code ecrit pour ce projet

- `src/components/interactive/Interactive.tsx` : suit survol, focus et appui, puis
  transmet l'etat aux cartes Amicro via leur prop `hovered`. C'est ce qui les rend
  utilisables au clavier.
- `src/demo/Gallery.tsx`, `src/demo/registry.ts`, `src/demo/main.tsx`, `src/demo/demo.css`
- `composants.html`
