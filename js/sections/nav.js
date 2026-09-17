/**
 * 01 — Navigation.
 *
 * Un seul role ici : ne jamais afficher deux fois la meme action.
 * Le bouton de la barre ne parait que lorsque celui du hero a quitte
 * l'ecran. Il est absent par defaut : sans script, la page garde donc
 * la seule action du hero, au lieu de l'afficher deux fois.
 */
import { defineSection } from '../lib/section.js';

/**
 * Le logotype est decoupe lettre par lettre pour que chacune puisse se
 * pencher a son tour. Le point, lui, est la signature : il a sa propre
 * classe. Sans script, le mot reste un mot.
 */
function splitBrand(brand) {
  const text = brand.textContent.trim();
  const frag = document.createDocumentFragment();
  [...text].forEach((ch, i) => {
    const span = document.createElement('span');
    span.className = ch === '.' ? 'nav__dot' : 'nav__l';
    span.style.setProperty('--i', ch === '.' ? [...text].length : i);
    span.textContent = ch;
    frag.appendChild(span);
  });
  brand.replaceChildren(frag);
}

export default defineSection('nav', '[data-nav-root]', () => {
  const html = document.documentElement;
  const brand = document.querySelector('[data-brand]');
  if (brand) splitBrand(brand);

  const heroCta = document.querySelector('[data-hero-cta]');
  if (!heroCta) return;
  const io = new IntersectionObserver(([e]) => {
    html.toggleAttribute('data-nav-cta', !e.isIntersecting);
  });
  io.observe(heroCta);
  return () => { io.disconnect(); html.removeAttribute('data-nav-cta'); };
});
