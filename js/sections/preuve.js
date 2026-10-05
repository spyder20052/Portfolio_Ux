/**
 * 05 — Curious., en entier.
 *
 * La preuve : le projet se reconstruit sous le defilement, du post au
 * site, en cinq temps. Chaque piece — une image du post, un extrait, un
 * acteur genere, une video — porte son chemin : sa place, sa taille, son
 * angle et son opacite a chaque temps (`data-chemin`). Le script lit la
 * progression dans la section, trouve entre quels temps on est, et
 * interpole. Rien d'autre : une translation, une echelle, une opacite
 * par piece, le composeur fait le reste.
 *
 * Le defilement reste natif, suivi avec un leger retard comme le ruban.
 * Sans script ou en mouvement reduit : les cinq temps a plat.
 */
import { defineSection } from '../lib/section.js';
import { env, onEnvChange } from '../lib/env.js';
import { clamp, smooth, ease } from '../lib/courbe.js';

const RETARD = 0.09;                         // s, constante de temps du suivi
const COURSE = 4.2;                          // hauteurs d'ecran de defilement
const CLES = [0.05, 0.28, 0.52, 0.75, 0.95]; // ou chaque temps est entier, en progression

export default defineSection('preuve', '[data-preuve]', (root) => {
  const vue = root.querySelector('[data-preuve-vue]');
  const scene = root.querySelector('[data-preuve-scene]');
  const murs = [...root.querySelectorAll('[data-preuve-mur]')];
  const temps = [...root.querySelectorAll('[data-temps]')];
  const pieces = [...root.querySelectorAll('[data-piece]')].map((el) => {
    const brut = JSON.parse(el.dataset.chemin);
    // Une piece absente d'un temps y garde la place du temps voisin,
    // eteinte : elle arrive et repart la ou elle est, sans sauter.
    const etats = brut.map((s) => (s ? [...s] : null));
    for (let i = 0; i < etats.length; i++) {
      if (etats[i]) continue;
      const voisin = etats.slice(0, i).reverse().find(Boolean) || etats.slice(i + 1).find(Boolean);
      etats[i] = voisin ? [voisin[0], voisin[1], voisin[2], voisin[3], 0] : [0.5, 0.5, 0.1, 0, 0];
    }
    const img = el.tagName === 'IMG' ? el : el.querySelector('img');
    const ar = img && img.naturalWidth ? img.naturalWidth / img.naturalHeight : (img?.width && img?.height ? img.width / img.height : 1);
    return { el, etats, ar: el.classList.contains('piece--texte') ? null : ar, wmax: parseFloat(el.dataset.wmax) || 0.92,
             video: el.querySelector('video'), film: el.dataset.video || '', hb: 0, px: null, joue: false };
  });

  let actif = false, raf = 0, avant = 0, ys = 0, murActif = 0, vise = -1;
  let W = 0, H = 0, haut = 0, plage = 1;
  const vp9 = document.createElement('video').canPlayType('video/webm; codecs="vp9"') === 'probably';

  /* ── Mise en page ─────────────────────────────────────────────── */
  function mesure() {
    W = vue.clientWidth || innerWidth; H = innerHeight;
    haut = root.getBoundingClientRect().top + scrollY;
    plage = Math.max(1, root.offsetHeight - H);
    root.style.setProperty('--preuve-course', `${(H * COURSE).toFixed(0)}px`);
    // En portrait, le texte du temps prend le bas du cadre : la
    // composition se resserre vers le haut, et les pieces sont plus
    // petites — le haut de l'ecran est a elles, le bas aux mots.
    const portrait = W < H * 0.9;
    for (const p of pieces) {
      // En pixels : la hauteur est bornee par la largeur disponible, et
      // la taille de base est la plus grande que la piece atteint — on
      // la pose une fois, puis on ne fait que la reduire par l'echelle.
      p.px = p.etats.map(([x, y, h, r, o]) => {
        let hp = h * H, yy = y;
        if (portrait) { hp *= 0.7; yy = 0.08 + y * 0.66; }
        if (p.ar) hp = Math.min(hp, (p.wmax * W) / p.ar);
        return [x * W, yy * H, hp, r, o];
      });
      p.hb = Math.max(...p.px.map((s) => s[2]));
      if (p.ar) {
        p.el.style.width = `${(p.hb * p.ar).toFixed(1)}px`;
        p.el.style.height = `${p.hb.toFixed(1)}px`;
      } else {
        p.el.style.fontSize = `${p.hb.toFixed(1)}px`;
      }
    }
  }

  /* ── Le mur prend la couleur du temps ─────────────────────────── */
  function habille(i) {
    if (i === vise) return;
    temps[vise]?.removeAttribute('data-vise');
    temps[i]?.setAttribute('data-vise', '');
    vise = i;
    if (!murs.length) return;
    const entrant = murs[1 - murActif], sortant = murs[murActif];
    entrant.style.setProperty('--teinte', temps[i]?.style.getPropertyValue('--teinte') || 'transparent');
    entrant.setAttribute('data-vif', '');
    sortant.removeAttribute('data-vif');
    murActif = 1 - murActif;
  }

  /* ── Les videos : elles jouent quand elles se voient ─────────── */
  function anime(p, o) {
    if (!p.video) return;
    const veut = o > 0.08 && !document.hidden;
    if (veut && p.video.paused) {
      const src = (format) => (p.film.endsWith('presentation') ? `${p.film}-${env.desktop ? 1280 : 720}.${format}` : `${p.film}.${format}`);
      if (!p.video.getAttribute('src')) {
        p.video.src = src(vp9 ? 'webm' : 'mp4');
        // Le WebM ne passe pas : on repasse en H.264.
        p.video.addEventListener('error', () => { if (p.video.getAttribute('src')?.endsWith('.webm')) { p.video.src = src('mp4'); p.video.load(); p.video.play().catch(() => {}); } });
      }
      p.video.play().catch((e) => { if (e?.name === 'NotSupportedError' && p.video.getAttribute('src')?.endsWith('.webm')) { p.video.src = src('mp4'); p.video.load(); p.video.play().catch(() => {}); } });
    } else if (!veut && !p.video.paused) {
      p.video.pause();
      if (p.video.currentTime > 0) p.video.currentTime = 0;
    }
  }

  /* ── Une image ────────────────────────────────────────────────── */
  function dessine(y) {
    const d = clamp(y / plage, 0, 1);
    // Entre quels temps sommes-nous, et ou entre les deux.
    let i = 0;
    while (i < CLES.length - 2 && d > CLES[i + 1]) i++;
    const t = smooth(CLES[i], CLES[i + 1], d);
    habille(t < 0.5 ? i : i + 1);
    for (const p of pieces) {
      const a = p.px[i], b = p.px[i + 1];
      const x = a[0] + (b[0] - a[0]) * t, yy = a[1] + (b[1] - a[1]) * t;
      const h = a[2] + (b[2] - a[2]) * t, r = a[3] + (b[3] - a[3]) * t;
      const o = a[4] + (b[4] - a[4]) * t;
      const k = h / p.hb;
      const w = p.ar ? p.hb * p.ar : p.el.offsetWidth;
      p.el.style.transform = `translate3d(${(x - w / 2).toFixed(1)}px, ${(yy - p.hb / 2).toFixed(1)}px, 0) rotate(${r.toFixed(2)}deg) scale(${k.toFixed(4)})`;
      p.el.style.opacity = o.toFixed(3);
      const vu = o > 0.01;
      if (vu !== p.joue) { p.el.style.visibility = vu ? 'visible' : 'hidden'; p.joue = vu; }
      anime(p, o);
    }
  }

  /* ── Le suivi ─────────────────────────────────────────────────── */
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
    if (actif || env.reduced || !scene) return;
    actif = true;
    root.dataset.scene = '';
    mesure();
    ys = scrollY - haut;
    dessine(ys);
    addEventListener('scroll', demande, { passive: true });
    addEventListener('resize', auRedim);
    document.addEventListener('visibilitychange', demande);
  }

  function arrete() {
    if (!actif) return;
    actif = false;
    cancelAnimationFrame(raf); raf = 0; avant = 0;
    removeEventListener('scroll', demande);
    removeEventListener('resize', auRedim);
    document.removeEventListener('visibilitychange', demande);
    delete root.dataset.scene;
    root.style.removeProperty('--preuve-course');
    for (const p of pieces) {
      p.el.removeAttribute('style'); p.joue = false;
      if (p.video) { p.video.pause(); }
    }
    for (const m of murs) { m.removeAttribute('data-vif'); m.removeAttribute('style'); }
    temps[vise]?.removeAttribute('data-vise'); vise = -1;
  }

  // Les images qui arrivent apres la mesure : on remesure leur format.
  for (const p of pieces) {
    const img = p.el.tagName === 'IMG' ? p.el : p.el.querySelector('img');
    if (img && !img.complete) img.addEventListener('load', () => { if (p.ar) p.ar = img.naturalWidth / img.naturalHeight; auRedim(); }, { once: true });
  }

  demarre();
  const off = onEnvChange(() => (env.reduced ? arrete() : demarre()));
  return () => { arrete(); off(); };
});
