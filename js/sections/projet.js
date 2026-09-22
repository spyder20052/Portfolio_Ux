/**
 * 05 — Un projet en entier.
 *
 * Le second sommet : la preuve. Un seul projet se reconstruit, en
 * quatre temps que le defilement deroule et rembobine :
 *
 *   0.00 → 0.22  le brief          la matiere est la, entiere
 *   0.22 → 0.46  la matiere        elle se divise en six couleurs —
 *                premiere           celles du projet, relevees dans ses
 *                                   visuels finis
 *   0.46 → 0.72  les pieces        les visuels arrivent un a un et se
 *                                   deploient
 *   0.72 → 1.00  ce qui reste      ils se rangent derriere le visuel
 *                                   principal, la palette dessous
 *
 * L'etat final est ecrit dans la feuille de styles : sans script ou en
 * mouvement reduit, c'est lui qu'on voit, pose. Le script ne fait que
 * derouler le chemin jusqu'a lui.
 */
import { defineSection } from '../lib/section.js';
import { env, onEnvChange } from '../lib/env.js';
import { clamp, smooth } from '../lib/courbe.js';

const mix = (a, b, t) => a + (b - a) * t;

// D'ou viennent les pieces (hors champ), et ou elles se deploient.
const DEPART = [[-30, 22, -18], [130, 18, 14], [-26, 84, 10], [126, 88, -12]];
const DEPLOI = [[26, 36, -8], [74, 32, 6], [28, 70, 5], [72, 72, -7]];
const RANGE = [[38, 47, -6], [62, 45, 5], [35, 56, -3], [65, 57, 4]];
const ETAPES = [[0, 0.22], [0.22, 0.46], [0.46, 0.72], [0.72, 1.01]];

export default defineSection('projet', '[data-projet]', (section) => {
  const etapes = [...section.querySelectorAll('[data-etape]')];
  const fiche = section.querySelector('.projet__fiche');
  const matiere = section.querySelector('[data-projet-matiere]');
  const pieces = [...section.querySelectorAll('[data-piece]')];
  const final = section.querySelector('[data-projet-final]');
  const pastilles = [...section.querySelectorAll('[data-pastille]')];

  // En mouvement reduit, on ne demande pas la scene : tout reste pose.
  if (env.reduced) return;
  section.setAttribute('data-scene', '');

  const regle = (el, x, y, r, s, o) => {
    el.style.setProperty('--x', `${x.toFixed(2)}%`);
    el.style.setProperty('--y', `${y.toFixed(2)}%`);
    el.style.setProperty('--r', `${r.toFixed(2)}deg`);
    el.style.setProperty('--s', s.toFixed(3));
    el.style.setProperty('--o', o.toFixed(3));
  };

  let demande = 0;
  function rend() {
    demande = 0;
    const r = section.getBoundingClientRect();
    const course = r.height - window.innerHeight;
    const p = course > 4 ? clamp(-r.top / course, 0, 1) : 0;

    // Le recit : un temps a la fois, fondu enchaine.
    etapes.forEach((el, k) => {
      const [a, b] = ETAPES[k];
      const vu = smooth(a - 0.03, a + 0.03, p) * (k === 3 ? 1 : 1 - smooth(b - 0.03, b + 0.03, p));
      el.style.setProperty('--vu', (k === 0 ? Math.max(vu, 1 - smooth(0.19, 0.25, p)) : vu).toFixed(3));
    });
    fiche.style.setProperty('--fin', smooth(0.84, 0.96, p).toFixed(3));

    // La matiere, entiere au debut, se divise en couleurs.
    const divise = smooth(0.2, 0.32, p);
    regle(matiere, 50, 50, 0, 1 - divise * 0.8, 1 - divise);

    // Les couleurs : elles sortent d'elle et se rangent en ligne, puis
    // descendent sous le visuel final.
    const sort = smooth(0.2, 0.36, p);
    const range = smooth(0.48, 0.66, p);
    pastilles.forEach((el, i) => {
      const xLigne = 18 + i * 12.8, xBande = 20 + i * 12;
      const x = mix(mix(50, xLigne, sort), xBande, range);
      const y = mix(50, 95, range);
      regle(el, x, y, mix((i - 2.5) * 9, 0, sort), mix(0, 1, sort) * mix(1, 0.72, range), sort);
      el.style.setProperty('--code', (sort * (1 - range)).toFixed(3));
    });

    // Les pieces : une a une, de hors champ au deploiement, puis rangees.
    const serre = smooth(0.74, 0.9, p);
    pieces.forEach((el, j) => {
      const entre = smooth(0.46 + j * 0.04, 0.58 + j * 0.04, p);
      const [x0, y0, r0] = DEPART[j], [x1, y1, r1] = DEPLOI[j], [x2, y2, r2] = RANGE[j];
      regle(el,
        mix(mix(x0, x1, entre), x2, serre),
        mix(mix(y0, y1, entre), y2, serre),
        mix(mix(r0, r1, entre), r2, serre),
        mix(1, 0.9, serre), entre);
    });

    // Ce qui reste : le visuel principal se pose sur les pieces.
    const reste = smooth(0.74, 0.88, p);
    regle(final, 50, mix(54, 47, reste), mix(3, 0, reste), 0.86 + reste * 0.14, reste);
  }

  const onScroll = () => { if (!demande) demande = requestAnimationFrame(rend); };
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { window.addEventListener('scroll', onScroll, { passive: true }); onScroll(); }
    else window.removeEventListener('scroll', onScroll);
  });
  io.observe(section);
  window.addEventListener('resize', onScroll);
  rend();

  const stopEnv = onEnvChange(() => {
    if (env.reduced) {
      window.removeEventListener('scroll', onScroll);
      [matiere, final, ...pieces, ...pastilles, ...etapes, fiche].forEach((el) => el.removeAttribute('style'));
      section.removeAttribute('data-scene');
    }
  });

  return () => {
    cancelAnimationFrame(demande); io.disconnect(); stopEnv?.();
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
  };
});
