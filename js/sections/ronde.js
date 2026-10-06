/**
 * 04 — La ronde.
 *
 * Huit pieces font la ronde autour de la phrase, sur une ellipse vue un
 * peu d'en haut : en bas, devant, la plus proche et la plus grande ; en
 * haut, derriere la phrase, petite. Le defilement fait tourner la ronde
 * d'un tour sur la hauteur du bloc, dans l'ordre de la phrase — chaque
 * piece passe devant a son tour — et, quand on ne defile pas, elle
 * derive lentement : une ronde ne s'arrete pas tout a fait. La piece de
 * devant recoit `data-devant` : sa pastille s'ouvre sur ses outils.
 *
 * Le defilement reste natif, suivi avec un leger retard. Un clic sur une
 * piece suit son ancre : la section des fiches l'ouvre. Sans script ou en
 * mouvement reduit : la phrase, puis les pieces a plat.
 */
import { defineSection } from '../lib/section.js';
import { env, onEnvChange } from '../lib/env.js';
import { clamp, smooth, ease } from '../lib/courbe.js';

const RETARD = 0.09;   // s, constante de temps du suivi
const COURSE = 1.6;    // hauteurs d'ecran de defilement
const TOURS = 1;       // tours de ronde sur la course
const DERIVE = 0.05;   // rad/s, la ronde derive quand on ne defile pas
const LOIN = 0.55;     // echelle de la piece la plus eloignee
const DEVANT = 0.18;   // ce que gagne en plus la piece qui passe devant

export default defineSection('ronde', '[data-ronde]', (root) => {
  const pieces = [...root.querySelectorAll('[data-ronde-piece]')];
  let actif = false, raf = 0, avant = 0, ys = 0, haut = 0, plage = 1, H = 0, W = 0;
  let rx = 0, ry = 0, derive = 0, devant = null;
  let queue = 0;        // px : la pause que le ruban garde a sa fin, pendant laquelle la ronde se forme par-dessus
  let entree = false;   // la ronde est-elle encore en train d'arriver

  function mesure() {
    H = innerHeight; W = innerWidth;
    haut = root.getBoundingClientRect().top + scrollY;
    root.style.setProperty('--ronde-course', `${(H * COURSE).toFixed(0)}px`);
    plage = Math.max(1, root.offsetHeight - H);
    queue = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ruban-queue')) || 0;
    const portrait = H > W;
    // L'ellipse : large sur un ecran large ; en portrait, plus etroite
    // (elle tourne sous la phrase, pas autour) et un peu moins haute.
    rx = portrait ? W * 0.30 : Math.min(W * 0.36, 620);
    ry = portrait ? H * 0.19 : H * 0.265;   // en paysage, assez haute pour que la piece de devant passe sous la phrase
  }

  /* ── Une image ────────────────────────────────────────────────── */
  function dessine(y) {
    // L'entree : par-dessus la fin du ruban, le sol monte et les pieces
    // arrivent par la droite, l'une apres l'autre, dans le sens du ruban.
    const e = queue ? clamp(y / queue, 0, 1) : 1;
    root.style.setProperty('--e', e.toFixed(3));
    const arrive = e < 1;
    if (arrive !== entree) { entree = arrive; root.toggleAttribute('data-entree', arrive); }
    const d = clamp((y - queue) / Math.max(1, plage - queue), 0, 1);
    // La piece i est devant (en bas, angle +pi/2) quand d = i / n.
    const n = pieces.length;
    const theta = Math.PI / 2 - d * Math.PI * 2 * TOURS - derive;
    let meilleur = null, zMax = -2;
    pieces.forEach((p, i) => {
      const phi = theta - (i / n) * Math.PI * 2;
      let x = rx * Math.cos(phi), yy = ry * Math.sin(phi);
      const z = Math.sin(phi);   // 1 devant, -1 derriere
      let s = LOIN + (1 - LOIN) * (z + 1) / 2 + DEVANT * smooth(0.8, 1, z);
      if (arrive) {
        const ei = clamp((e - i * 0.05) / 0.6, 0, 1), ee = 1 - Math.pow(1 - ei, 3);
        x += (1 - ee) * (W * 0.75 + rx);
        yy -= (1 - ee) * H * 0.08;
        s *= 0.5 + 0.5 * ee;
        p.style.opacity = ee.toFixed(3);
      } else if (p.style.opacity) p.style.opacity = '';
      p.style.transform = `translate3d(${x.toFixed(1)}px, ${yy.toFixed(1)}px, 0) scale(${s.toFixed(4)})`;
      // Fin : deux voisines de devant ne doivent pas se disputer l'ordre
      // (a 9 pas, deux pieces tombaient sur le meme rang et la pastille
      // ouverte passait dessous). La phrase est au rang 100.
      p.style.zIndex = String(100 + Math.round(z * 90));
      if (z > zMax) { zMax = z; meilleur = p; }
    });
    if (meilleur !== devant) {
      devant?.removeAttribute('data-devant');
      meilleur?.setAttribute('data-devant', '');
      devant = meilleur;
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
    const r = root.getBoundingClientRect();
    const visible = r.bottom > 0 && r.top < innerHeight;
    if (visible) derive += dt * DERIVE;
    dessine(ys);
    // Tant que la section est a l'ecran, la ronde derive ; hors de
    // l'ecran, elle dort.
    if ((ys !== cible || visible) && !document.hidden) raf = requestAnimationFrame(boucle);
    else avant = 0;
  }
  const demande = () => { if (!raf && actif) raf = requestAnimationFrame(boucle); };
  let minuteur = 0;
  const auRedim = () => { clearTimeout(minuteur); minuteur = setTimeout(() => { if (actif) { mesure(); dessine(ys); } }, 120); };

  function demarre() {
    if (actif || env.reduced || !pieces.length) return;
    actif = true;
    root.dataset.scene = '';
    mesure();
    ys = scrollY - haut;
    dessine(ys);
    addEventListener('scroll', demande, { passive: true });
    addEventListener('resize', auRedim);
    document.addEventListener('visibilitychange', demande);
    demande();
  }

  function arrete() {
    if (!actif) return;
    actif = false;
    cancelAnimationFrame(raf); raf = 0; avant = 0;
    clearTimeout(minuteur);
    removeEventListener('scroll', demande);
    removeEventListener('resize', auRedim);
    document.removeEventListener('visibilitychange', demande);
    delete root.dataset.scene;
    root.style.removeProperty('--ronde-course');
    for (const p of pieces) { p.removeAttribute('style'); p.removeAttribute('data-devant'); }
    devant = null; entree = false;
    root.removeAttribute('data-entree'); root.style.removeProperty('--e');
  }

  demarre();
  const off = onEnvChange(() => (env.reduced ? arrete() : demarre()));
  return () => { arrete(); off(); };
});
