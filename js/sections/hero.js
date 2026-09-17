/**
 * 02 — Hero.
 *
 * Le mur ne bouge pas tout seul : il derive tres legerement sous le
 * pointeur, ce qui suffit a lui donner de la profondeur sans jamais
 * gener la lecture. Le retournement des tuiles est en CSS pur, donc
 * il marche aussi bien a la souris qu'au clavier.
 */
import { defineSection } from '../lib/section.js';
import { env } from '../lib/env.js';

export default defineSection('hero', '[data-wall]', (wall) => {
  const grid = wall.querySelector('.wall__grid');
  if (!grid || env.reduced || !env.fine) return;

  let raf = 0, tx = 0, ty = 0, cx = 0, cy = 0;

  const loop = () => {
    cx += (tx - cx) * 0.07;
    cy += (ty - cy) * 0.07;
    grid.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0)`;
    raf = (Math.abs(tx - cx) > 0.04 || Math.abs(ty - cy) > 0.04) ? requestAnimationFrame(loop) : 0;
  };

  const onMove = (e) => {
    tx = (e.clientX / innerWidth - 0.5) * -22;
    ty = (e.clientY / innerHeight - 0.5) * -12;
    if (!raf) raf = requestAnimationFrame(loop);
  };
  window.addEventListener('pointermove', onMove, { passive: true });

  return () => {
    window.removeEventListener('pointermove', onMove);
    cancelAnimationFrame(raf);
    grid.style.transform = '';
  };
});
