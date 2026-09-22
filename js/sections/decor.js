/**
 * Le decor du hero : une piece dessinee, et la vue derriere sa vitre.
 *
 * Tout vient d'une fiche ecrite dans la page par
 * design-demos/decoupe-fenetre.py. Tant qu'elle est vide, ce module ne
 * fait rien et le hero reste tel qu'il est : on peut donc le livrer avant
 * les images. Elle est dans la page et pas dans un fichier : aucune
 * requete, donc ni 404 en production ni decor qui arrive en retard.
 *
 * Trois choix, a chaque redimensionnement et a chaque changement de
 * theme :
 *   — le format : un ecran en hauteur prend la version 4x5 si elle existe ;
 *   — le monde : la nuit prend la version nuit. Sans elle, le decor se
 *     retire — une piece creme sur un site noir casserait tout ;
 *   — la vue : une video en boucle, en pause des que le hero sort de
 *     l'ecran, et une image fixe en mouvement reduit.
 */
import { defineSection } from '../lib/section.js';
import { env, onEnvChange } from '../lib/env.js';

export default defineSection('decor', '[data-decor]', (decor) => {
  const html = document.documentElement;
  const plan = decor.querySelector('[data-decor-plan]');
  const illu = decor.querySelector('[data-decor-illu]');
  const vue = decor.querySelector('[data-decor-vue]');
  const voile = decor.querySelector('.hero__voile');
  const textes = ['[data-hero-title]', '.hero__lead', '[data-hero-cta]']
    .map((s) => document.querySelector(s)).filter(Boolean);
  const nuitSysteme = matchMedia('(prefers-color-scheme: dark)');

  let fiche = null, choisi = '', video = null, vu = true, fini = false;

  const sombre = () => html.dataset.theme
    ? html.dataset.theme === 'dark'
    : nuitSysteme.matches;

  function variante() {
    if (!fiche) return null;
    const enHauteur = window.innerWidth / window.innerHeight < 0.9;
    const nuit = sombre();
    const ordre = nuit
      ? (enHauteur ? ['nuit-4x5', 'nuit-16x9'] : ['nuit-16x9', 'nuit-4x5'])
      : (enHauteur ? ['4x5', '16x9'] : ['16x9', '4x5']);
    const cle = ordre.find((k) => fiche[k]);
    return cle ? { cle, ...fiche[cle] } : null;
  }

  function applique() {
    const v = variante();
    if (!v) { decor.hidden = true; decor.removeAttribute('data-pret'); choisi = ''; return; }
    decor.hidden = false;
    if (v.cle === choisi) return;
    choisi = v.cle;
    plan.style.setProperty('--ar', (v.w / v.h).toFixed(4));
    plan.style.setProperty('--vx0', `${v.vitre.x0}%`);
    plan.style.setProperty('--vy0', `${v.vitre.y0}%`);
    plan.style.setProperty('--vx1', `${v.vitre.x1}%`);
    plan.style.setProperty('--vy1', `${v.vitre.y1}%`);
    // L'image parait quand elle est prete : un decor qui se construit
    // par bandes devant le visiteur ressemble a une panne.
    decor.removeAttribute('data-pret');
    illu.onload = () => { if (!fini) { decor.setAttribute('data-pret', ''); caleVoile(); } };
    illu.src = v.src;
  }

  /**
   * Le voile epouse le bloc de texte, ou qu'il tombe sur la vitre. On ne
   * suppose rien : la vitre est la ou le rendu l'a mise, le texte la ou
   * la mise en page l'a pose, et c'est leur rencontre qu'il faut couvrir.
   */
  function caleVoile() {
    if (!voile || !textes.length) return;
    const rv = voile.getBoundingClientRect();
    if (rv.width < 2) return;
    let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity;
    for (const el of textes) {
      const x = el.getBoundingClientRect();
      if (x.width < 1) continue;
      l = Math.min(l, x.left); t = Math.min(t, x.top); r = Math.max(r, x.right); b = Math.max(b, x.bottom);
    }
    if (!isFinite(l)) return;
    const cx = ((l + r) / 2 - rv.left) / rv.width * 100;
    const cy = ((t + b) / 2 - rv.top) / rv.height * 100;
    // Un peu plus large que le texte : le voile doit s'eteindre avant
    // d'atteindre ses bords, jamais sur une lettre.
    voile.style.setProperty('--voile-x', `${cx.toFixed(1)}%`);
    voile.style.setProperty('--voile-y', `${cy.toFixed(1)}%`);
    voile.style.setProperty('--voile-l', `${((r - l) / rv.width * 100 * 0.78).toFixed(1)}%`);
    voile.style.setProperty('--voile-h', `${((b - t) / rv.height * 100 * 0.9).toFixed(1)}%`);
  }

  function monteVue() {
    const f = fiche?.vue;
    if (!f) return;
    vue.replaceChildren();
    if (env.reduced) {
      // En mouvement reduit, la vue ne bouge pas : son image fixe suffit.
      const img = document.createElement('img');
      img.src = f.affiche; img.alt = ''; img.decoding = 'async';
      vue.append(img);
      video = null;
      return;
    }
    video = document.createElement('video');
    Object.assign(video, { muted: true, loop: true, playsInline: true, autoplay: true, preload: 'metadata' });
    video.setAttribute('muted', '');
    video.poster = f.affiche;
    for (const [src, type] of [[f.webm, 'video/webm'], [f.mp4, 'video/mp4']]) {
      const s = document.createElement('source');
      s.src = src; s.type = type;
      video.append(s);
    }
    vue.append(video);
  }

  // La vue ne tourne que si on la regarde.
  const io = new IntersectionObserver(([e]) => {
    vu = e.isIntersecting;
    if (!video) return;
    if (vu && !document.hidden) video.play().catch(() => {});
    else video.pause();
  });
  const onCache = () => {
    if (!video) return;
    if (document.hidden) video.pause(); else if (vu) video.play().catch(() => {});
  };

  let cale = 0;
  const onResize = () => {
    applique();
    cancelAnimationFrame(cale);
    cale = requestAnimationFrame(caleVoile);
  };
  const suitTheme = new MutationObserver(applique);

  try {
    fiche = JSON.parse(decor.querySelector('[data-decor-fiche]')?.textContent || 'null');
  } catch { fiche = null; }
  // Pas de fiche, pas de decor : ce n'est pas une erreur.
  if (!fiche) return;

  applique();
  monteVue();
  io.observe(decor);
  window.addEventListener('resize', onResize);
  nuitSysteme.addEventListener('change', applique);
  suitTheme.observe(html, { attributes: true, attributeFilter: ['data-theme'] });
  document.addEventListener('visibilitychange', onCache);

  const stopEnv = onEnvChange(() => monteVue());

  return () => {
    fini = true;
    io.disconnect(); suitTheme.disconnect(); stopEnv?.();
    window.removeEventListener('resize', onResize);
    nuitSysteme.removeEventListener('change', applique);
    document.removeEventListener('visibilitychange', onCache);
    video?.pause();
  };
});
