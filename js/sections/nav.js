/**
 * 01 — Navigation.
 *
 * Un seul role ici : ne jamais afficher deux fois la meme action.
 * Le bouton de la barre ne parait que lorsque celui du hero a quitte
 * l'ecran. Il est absent par defaut : sans script, la page garde donc
 * la seule action du hero, au lieu de l'afficher deux fois.
 */
import { defineSection } from '../lib/section.js';

export default defineSection('nav', '[data-nav-root]', () => {
  const html = document.documentElement;
  const heroCta = document.querySelector('[data-hero-cta]');
  if (!heroCta) return;
  const io = new IntersectionObserver(([e]) => {
    html.toggleAttribute('data-nav-cta', !e.isIntersecting);
  });
  io.observe(heroCta);
  return () => { io.disconnect(); html.removeAttribute('data-nav-cta'); };
});
