/**
 * 06 — Toi.
 *
 * Du pixel a la photo : le portrait en pixels est la des le depart, la
 * photo se pose dessus a mesure qu'on descend, et les trois lignes
 * s'allument l'une apres l'autre. Une opacite, une echelle, trois
 * attributs : c'est tout ce que le script ecrit.
 *
 * Le defilement reste natif, suivi avec un leger retard. Sans script
 * ou en mouvement reduit : la photo et les lignes, a plat.
 */
import { defineSection } from '../lib/section.js';
import { env, onEnvChange } from '../lib/env.js';
import { clamp, smooth, ease } from '../lib/courbe.js';

const RETARD = 0.09;   // s, constante de temps du suivi
const COURSE = 1.5;    // hauteurs d'ecran de defilement
const SEUILS = [0.08, 0.42, 0.74];   // ou chaque ligne s'allume, en progression

export default defineSection('toi', '[data-toi]', (root) => {
  const photo = root.querySelector('[data-toi-photo]');
  const pixel = root.querySelector('[data-toi-pixel]');
  const lignes = [...root.querySelectorAll('[data-toi-ligne]')];
  let actif = false, raf = 0, avant = 0, ys = 0, haut = 0, plage = 1;

  function mesure() {
    haut = root.getBoundingClientRect().top + scrollY;
    plage = Math.max(1, root.offsetHeight - innerHeight);
    root.style.setProperty('--toi-course', `${(innerHeight * COURSE).toFixed(0)}px`);
  }

  function dessine(y) {
    const d = clamp(y / plage, 0, 1);
    // La photo vient sur les pixels entre le quart et les trois quarts
    // de la course ; les pixels respirent un peu avant de disparaitre.
    const o = smooth(0.22, 0.72, d);
    if (photo) photo.style.opacity = o.toFixed(3);
    if (pixel) pixel.style.transform = `scale(${(1.05 - 0.05 * smooth(0, 0.72, d)).toFixed(4)})`;
    lignes.forEach((l, i) => l.toggleAttribute('data-vise', d >= SEUILS[i]));
  }

  function boucle(now) {
    raf = 0;
    const dt = avant ? Math.min(0.05, (now - avant) / 1000) : 0.016;
    avant = now;
    const cible = scrollY - haut;
    ys += (cible - ys) * ease(dt, RETARD);
    if (Math.abs(cible - ys) < 0.25) ys = cible;
    dessine(ys);
    if (ys !== cible && !document.hidden) raf = requestAnimationFrame(boucle);
    else avant = 0;
  }
  const demande = () => { if (!raf && actif) raf = requestAnimationFrame(boucle); };
  let minuteur = 0;
  const auRedim = () => { clearTimeout(minuteur); minuteur = setTimeout(() => { if (actif) { mesure(); dessine(ys); } }, 120); };

  function demarre() {
    if (actif || env.reduced || !photo) return;
    actif = true;
    root.dataset.scene = '';
    mesure();
    ys = scrollY - haut;
    dessine(ys);
    addEventListener('scroll', demande, { passive: true });
    addEventListener('resize', auRedim);
  }

  function arrete() {
    if (!actif) return;
    actif = false;
    cancelAnimationFrame(raf); raf = 0; avant = 0;
    removeEventListener('scroll', demande);
    removeEventListener('resize', auRedim);
    delete root.dataset.scene;
    root.style.removeProperty('--toi-course');
    photo?.removeAttribute('style'); pixel?.removeAttribute('style');
    for (const l of lignes) l.removeAttribute('data-vise');
  }

  demarre();
  const off = onEnvChange(() => (env.reduced ? arrete() : demarre()));
  return () => { arrete(); off(); };
});
