/**
 * 04 — Ce que je fais.
 *
 * Quatre portes, une par genre de travail. Quand une porte passe au
 * point de mire — le milieu du cadre — elle s'allume, le mur prend la
 * couleur d'un vrai travail de ce genre, et ses trois exemples se
 * mettent a deriver. Chaque porte mene au premier travail de son genre
 * sur le ruban : on le demande au ruban par son nom ; s'il ne repond
 * pas, le lien suit son ancre.
 *
 * Le defilement reste natif. Rien n'est calcule tant qu'il ne bouge
 * pas, et la page ne fait que lire quatre rectangles par image.
 */
import { defineSection } from '../lib/section.js';
import { env, onEnvChange } from '../lib/env.js';

export default defineSection('faire', '[data-faire]', (root) => {
  const portes = [...root.querySelectorAll('[data-porte]')];
  const murs = [...root.querySelectorAll('[data-faire-mur]')];
  let murActif = 0;
  let vise = null;
  let actif = false;
  let raf = 0;

  // Les murs sont charges d'avance : quatre vignettes, deux kilooctets.
  for (const p of portes) if (p.dataset.mur) { const i = new Image(); i.decoding = 'async'; i.src = p.dataset.mur; }

  /** Le mur prend le travail de la porte : deux calques qui se relaient. */
  function habille(p) {
    if (!murs.length || !p?.dataset.mur) return;
    const entrant = murs[1 - murActif], sortant = murs[murActif];
    if (sortant.hasAttribute('data-vif') && sortant.querySelector('img').getAttribute('src') === p.dataset.mur) return;
    const img = entrant.querySelector('img');
    if (img.getAttribute('src') !== p.dataset.mur) img.src = p.dataset.mur;
    entrant.style.setProperty('--teinte', p.dataset.teinte || 'transparent');
    entrant.setAttribute('data-vif', '');
    sortant.removeAttribute('data-vif');
    murActif = 1 - murActif;
  }

  function regarde(p) {
    if (p === vise) return;
    vise?.removeAttribute('data-vise');
    p?.setAttribute('data-vise', '');
    vise = p;
    if (p) habille(p);
    else for (const m of murs) m.removeAttribute('data-vif');   // personne : le mur revient au sol
  }

  /**
   * La porte la plus proche du milieu du cadre est celle qu'on vise —
   * si elle en est assez pres. Avant d'arriver, aucune n'est allumee et
   * le mur reste au sol : la couleur vient avec la porte, elle ne
   * precede pas le visiteur a la sortie du ruban.
   */
  function dessine() {
    raf = 0;
    const H = innerHeight, mire = H * 0.5;
    let best = null, ecart = Infinity;
    for (const p of portes) {
      const r = p.getBoundingClientRect();
      const e = Math.abs(r.top + r.height / 2 - mire);
      if (e < ecart) { ecart = e; best = p; }
    }
    regarde(ecart < H * 0.42 ? best : null);
  }
  const demande = () => { if (!raf && actif) raf = requestAnimationFrame(dessine); };

  // Chaque porte mene au premier travail de son genre sur le ruban. Le
  // ruban annule l'evenement quand il repond ; sinon, l'ancre fait foi.
  const auClic = (e) => {
    const p = e.currentTarget.closest('[data-porte]');
    if (!actif || !p?.dataset.cible) return;
    const ok = dispatchEvent(new CustomEvent('ruban:aller', { detail: { titre: p.dataset.cible }, cancelable: true }));
    if (!ok) e.preventDefault();
  };
  for (const p of portes) p.querySelector('[data-porte-lien]')?.addEventListener('click', auClic);

  function demarre() {
    if (actif || env.reduced) return;
    actif = true;
    root.dataset.scene = '';
    addEventListener('scroll', demande, { passive: true });
    addEventListener('resize', demande);
    dessine();
  }

  function arrete() {
    if (!actif) return;
    actif = false;
    cancelAnimationFrame(raf); raf = 0;
    removeEventListener('scroll', demande);
    removeEventListener('resize', demande);
    delete root.dataset.scene;
    vise?.removeAttribute('data-vise'); vise = null;
    for (const m of murs) { m.removeAttribute('data-vif'); m.removeAttribute('style'); }
  }

  demarre();
  const off = onEnvChange(() => (env.reduced ? arrete() : demarre()));
  return () => { arrete(); off(); };
});
