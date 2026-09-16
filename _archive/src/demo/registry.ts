/** Provenance de chaque composant. Sert la galerie et le fichier d'attributions. */
export type Origin = 'amicro' | 'transitions' | 'canvasui' | 'beautifui';

export interface Source {
  /** Nom affiche dans la galerie. */
  title: string;
  /** Page exacte d'ou le code a ete copie. */
  url: string;
  /** Licence du code copie. */
  licence: string;
  /** Ce a quoi le composant reagit. */
  reacts: string;
}

export const ORIGINS: Record<Origin, { label: string; site: string; licence: string; note: string }> = {
  amicro: {
    label: 'Amicro',
    site: 'https://amicro.vercel.app/cards',
    licence: 'MIT, Syed Subhan Uddin',
    note: "Eventails de cartes en motion/react. Pilotes ici au survol, au focus et au clic par l'enveloppe Interactive.",
  },
  transitions: {
    label: 'Transitions.dev',
    site: 'https://transitions.dev/',
    licence: 'Libre d’usage en projet, redistribution de la collection interdite',
    note: 'Onglet React autonome de chaque page de detail. Les styles s’injectent tout seuls au premier import.',
  },
  canvasui: {
    label: 'Canvas UI',
    site: 'https://canvasui.dev/components',
    licence: 'MIT + Commons Clause, David Haz',
    note: 'Effets WebGL sur du vrai HTML. L’effet ne s’affiche qu’avec HTML-in-Canvas, sinon le contenu reste lisible.',
  },
  beautifui: {
    label: 'Beautiful UI',
    site: 'https://www.beautifului.dev/',
    licence: 'MIT, Shane Levine',
    note: 'Primitives d’interface pour agents. Tokens de couleur fournis par foundation.css.',
  },
};

export const SOURCES: Record<string, Source> = {
  CardArc5: { title: 'Arc 5 cartes', url: 'https://amicro.vercel.app/cards/card-arc-5', licence: 'MIT', reacts: 'survol, focus, clic' },
  CardArc7: { title: 'Arc 7 cartes', url: 'https://amicro.vercel.app/cards/card-arc-7', licence: 'MIT', reacts: 'survol, focus, clic' },
  CardLongArc5: { title: 'Arc long', url: 'https://amicro.vercel.app/cards/card-long-arc-5', licence: 'MIT', reacts: 'survol, focus, clic' },
  CardLinearSpread: { title: 'Etalement lineaire', url: 'https://amicro.vercel.app/cards/card-linear-spread', licence: 'MIT', reacts: 'survol, focus, clic' },
  CardCornerFan: { title: 'Eventail de coin', url: 'https://amicro.vercel.app/cards/card-corner-fan', licence: 'MIT', reacts: 'survol, focus, clic' },
  CardStampArc: { title: 'Arc timbre', url: 'https://amicro.vercel.app/cards/card-stamp-arc', licence: 'MIT', reacts: 'survol, focus, clic' },
  CardCascadeStagger: { title: 'Cascade decalee', url: 'https://amicro.vercel.app/cards/card-cascade-stagger', licence: 'MIT', reacts: 'survol, focus, clic' },
  CardScatterSpread: { title: 'Main distribuee', url: 'https://amicro.vercel.app/cards/card-scatter-spread', licence: 'MIT', reacts: 'survol, focus, clic' },
  CardWheelFan: { title: 'Roue radiale', url: 'https://amicro.vercel.app/cards/card-wheel-fan', licence: 'MIT', reacts: 'survol, focus, clic' },
  FocusBlur: { title: 'Flou de mise au point', url: 'https://amicro.vercel.app/cards', licence: 'MIT', reacts: 'survol, focus, clic' },
  CardCarousel: { title: 'Carrousel', url: 'https://amicro.vercel.app/cards/card-carousel-mono', licence: 'MIT', reacts: 'clic sur les fleches' },
  CardCoverFlow: { title: 'Cover flow', url: 'https://amicro.vercel.app/cards/card-cover-flow-mono', licence: 'MIT', reacts: 'clic sur les fleches' },
  CardTimeMachine: { title: 'Machine a remonter le temps', url: 'https://amicro.vercel.app/cards/card-time-machine-mono', licence: 'MIT', reacts: 'clic sur les fleches' },
  TextMorph: { title: 'Text morph', url: 'https://amicro.vercel.app/loaders/text-morph', licence: 'MIT', reacts: 'boucle continue' },

  LikeButton: { title: 'Bouton like', url: 'https://transitions.dev/detail.html?t=like-button', licence: 'Transitions.dev', reacts: 'clic, focus' },
  SuccessCheck: { title: 'Coche de succes', url: 'https://transitions.dev/detail.html?t=success-check', licence: 'Transitions.dev', reacts: 'clic, focus' },
  Toggle: { title: 'Interrupteur', url: 'https://transitions.dev/detail.html?t=toggle', licence: 'Transitions.dev', reacts: 'clic, focus' },
  Checkbox: { title: 'Case a cocher', url: 'https://transitions.dev/detail.html?t=checkbox-check', licence: 'Transitions.dev', reacts: 'clic, focus' },
  TiltCard: { title: 'Inclinaison 3D', url: 'https://transitions.dev/detail.html?t=3d-tilt', licence: 'Transitions.dev', reacts: 'survol, deplacement du pointeur' },
  AvatarGroup: { title: 'Groupe d’avatars', url: 'https://transitions.dev/detail.html?t=avatar-group-hover', licence: 'Transitions.dev', reacts: 'survol' },
  LearnMore: { title: 'En savoir plus', url: 'https://transitions.dev/detail.html?t=learn-more-hover', licence: 'Transitions.dev', reacts: 'survol, focus' },
  Tooltip: { title: 'Infobulle', url: 'https://transitions.dev/detail.html?t=tooltip-open-close', licence: 'Transitions.dev', reacts: 'survol, focus' },
  Accordion: { title: 'Accordeon', url: 'https://transitions.dev/detail.html?t=accordion', licence: 'Transitions.dev', reacts: 'clic, focus' },
  SlidingTabs: { title: 'Onglets glissants', url: 'https://transitions.dev/detail.html?t=tabs-sliding', licence: 'Transitions.dev', reacts: 'clic, focus' },

  Ripple: { title: 'Ripple', url: 'https://canvasui.dev/docs/components/ripple', licence: 'MIT + Commons Clause', reacts: 'clic, survol' },
  DecryptReveal: { title: 'Decrypt reveal', url: 'https://canvasui.dev/docs/components/decrypt-reveal', licence: 'MIT + Commons Clause', reacts: 'survol' },

  LoadingState: { title: 'Etat de chargement', url: 'https://www.beautifului.dev/#loading-state', licence: 'MIT', reacts: 'clic sur les variantes' },
  ThinkingState: { title: 'Reflexion', url: 'https://www.beautifului.dev/#thinking-state', licence: 'MIT', reacts: 'clic pour deplier' },
  StreamingText: { title: 'Texte en flux', url: 'https://www.beautifului.dev/#streaming-text', licence: 'MIT', reacts: 'clic, survol des sources' },
  ToolChips: { title: 'Pastilles d’outils', url: 'https://www.beautifului.dev/#tool-chips', licence: 'MIT', reacts: 'clic, survol' },
  ContextCards: { title: 'Cartes de contexte', url: 'https://www.beautifului.dev/#context-cards', licence: 'MIT', reacts: 'survol' },
  CodeBlock: { title: 'Bloc de code', url: 'https://www.beautifului.dev/#code-block', licence: 'MIT', reacts: 'clic, copie' },
};
