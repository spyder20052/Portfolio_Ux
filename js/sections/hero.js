/**
 * 02 — Hero.
 *
 * Calcule la mise en place de l'eventail et la republie a chaque
 * changement de taille. C'est la SEULE source de verite des positions :
 * la cinematique d'ouverture anime vers ces memes valeurs, elle n'en
 * invente aucune.
 *
 * Expose `window.__deck` pour que la cinematique puisse lire la mise
 * en place sans la recalculer.
 */
import { defineSection } from '../lib/section.js';
import { env } from '../lib/env.js';

/** Reglages de l'eventail. Tout part d'ici. */
const FAN = {
  maxRot: 9.5,     // degres au bord
  arc: 0.085,      // creux vertical, en hauteur de carte
  shrink: 0.05,    // les cartes du bord reculent legerement
  fill: 0.74,      // part de la largeur disponible reellement occupee
};

/**
 * Position d'une carte dans l'eventail.
 * @param {number} i     rang de la carte
 * @param {number} n     nombre de cartes
 * @param {number} span  largeur disponible pour les centres, en pixels
 * @param {number} cardH hauteur d'une carte, en pixels
 */
export function fanAt(i, n, span, cardH) {
  const t = n === 1 ? 0 : (i / (n - 1)) * 2 - 1;   // -1 a gauche, +1 a droite
  return {
    dx: t * (span / 2),
    dy: t * t * cardH * FAN.arc,                    // les bords descendent
    rot: t * FAN.maxRot,
    sc: 1 - Math.abs(t) * FAN.shrink,
  };
}

export default defineSection('hero', '[data-deck]', (deck) => {
  const slots = [...deck.querySelectorAll('[data-slot]')];
  const n = slots.length;
  if (!n) return;

  /** Largeur de carte : plus l'ecran est large, plus la carte est grande. */
  const cardWidth = () => {
    const w = deck.clientWidth;
    return Math.round(Math.min(Math.max(w * (w < 620 ? 0.27 : 0.155), 104), 172));
  };

  let layout = [];

  const measure = () => {
    const cw = cardWidth();
    const ch = cw * (4 / 3);
    // Plus l'ecran est etroit, plus les cartes se recouvrent : c'est ce
    // que fait une vraie main de cartes, et ca garde le visuel lisible.
    const fill = deck.clientWidth < 620 ? FAN.fill * 0.68 : FAN.fill;
    const span = Math.max(0, (deck.clientWidth - cw)) * fill;
    layout = slots.map((_, i) => ({ ...fanAt(i, n, span, ch), w: cw }));
    return layout;
  };

  /** Ecrit la mise en place. Utilise par le premier rendu et le redimensionnement. */
  const apply = () => {
    measure();
    slots.forEach((slot, i) => {
      const L = layout[i];
      slot.style.setProperty('--w', `${L.w}px`);
      slot.style.setProperty('--dx', `${L.dx.toFixed(1)}px`);
      slot.style.setProperty('--dy', `${L.dy.toFixed(1)}px`);
      slot.style.setProperty('--rot', `${L.rot.toFixed(2)}deg`);
      slot.style.setProperty('--sc', L.sc.toFixed(3));
      slot.style.zIndex = String(i + 1);
    });
  };

  apply();
  slots[n - 1]?.setAttribute('data-front', '');

  // La cinematique lit ces valeurs au lieu de les recalculer.
  window.__deck = { deck, slots, layout: () => layout, apply, cardWidth };

  /* ── L'eventail suit le pointeur, tres legerement ────────────────
   * Une seule transformation sur le conteneur : aucune carte n'est
   * touchee, donc le survol et la cinematique restent intacts.     */
  let onMove = null;
  if (env.fine && !env.reduced) {
    let raf = 0, tx = 0, ty = 0, cx = 0, cy = 0;
    const loop = () => {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      deck.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0)`;
      raf = Math.abs(tx - cx) > 0.05 || Math.abs(ty - cy) > 0.05 ? requestAnimationFrame(loop) : 0;
    };
    onMove = (e) => {
      tx = (e.clientX / innerWidth - 0.5) * 26;
      ty = (e.clientY / innerHeight - 0.5) * 14;
      if (!raf) raf = requestAnimationFrame(loop);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
  }

  const onResize = () => apply();
  window.addEventListener('resize', onResize);

  return () => {
    window.removeEventListener('resize', onResize);
    if (onMove) window.removeEventListener('pointermove', onMove);
    delete window.__deck;
  };
});
