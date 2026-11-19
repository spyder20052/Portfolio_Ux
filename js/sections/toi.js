/**
 * 02 — À propos.
 *
 * Du pixel a la photo : le portrait en pixels est la des le depart, la
 * photo se pose dessus pendant le premier ecran de la section. A cote,
 * les lignes et les competences montent a leur place quand elles
 * arrivent a l'ecran. Une opacite, une echelle, des attributs : c'est
 * tout ce que le script ecrit.
 *
 * Le defilement reste natif. Sans script ou en mouvement reduit : la
 * photo, les lignes et les competences, a plat.
 */
import { defineSection } from '../lib/section.js';
import { env, onEnvChange } from '../lib/env.js';
import { clamp, smooth } from '../lib/courbe.js';

const ENTREE = 0.88;   // une ligne monte quand son haut passe sous cette part de l'ecran

export default defineSection('toi', '[data-toi]', (root) => {
  const photo = root.querySelector('[data-toi-photo]');
  const pixel = root.querySelector('[data-toi-pixel]');
  const lignes = [...root.querySelectorAll('[data-toi-ligne]')];
  let actif = false, raf = 0;

  function dessine() {
    raf = 0;
    const H = innerHeight;
    const r = root.getBoundingClientRect();
    if (r.bottom < 0 || r.top > H) return;
    // La photo vient sur les pixels pendant qu'on entre dans la section.
    const d = clamp((H * 0.55 - r.top) / (H * 0.8), 0, 1);
    if (photo) photo.style.opacity = smooth(0.15, 0.85, d).toFixed(3);
    if (pixel) pixel.style.transform = `scale(${(1.05 - 0.05 * d).toFixed(4)})`;
    for (const l of lignes) {
      if (!l.hasAttribute('data-vise') && l.getBoundingClientRect().top < H * ENTREE) l.setAttribute('data-vise', '');
    }
  }
  const demande = () => { if (!raf && actif) raf = requestAnimationFrame(dessine); };

  function demarre() {
    if (actif || env.reduced || !photo) return;
    actif = true;
    root.dataset.scene = '';
    dessine();
    addEventListener('scroll', demande, { passive: true });
    addEventListener('resize', demande);
  }

  function arrete() {
    if (!actif) return;
    actif = false;
    cancelAnimationFrame(raf); raf = 0;
    removeEventListener('scroll', demande);
    removeEventListener('resize', demande);
    delete root.dataset.scene;
    photo?.removeAttribute('style'); pixel?.removeAttribute('style');
    for (const l of lignes) l.removeAttribute('data-vise');
  }

  demarre();
  const off = onEnvChange(() => (env.reduced ? arrete() : demarre()));
  return () => { arrete(); off(); };
});
